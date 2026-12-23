import React, { useState } from 'react';
import {
  Heart,
  MessageSquare,
  Bookmark,
  Share2,
  Flag,
  Send,
  Users,
  Search,
  Code2,
  Image as ImageIcon,
  UserPlus,
  UserCheck,
  Mail,
  CheckCircle2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { SafeImage, Modal } from '../ui/Primitives';
import { CommunityPost, CommunityUserSummary } from '../../types';

export const CommunityView: React.FC = () => {
  const {
    posts,
    createPost,
    toggleLikePost,
    toggleBookmarkPost,
    addComment,
    groups,
    toggleJoinGroup,
    communityUsers,
    toggleFollowUser,
    dms,
    sendDM,
    user,
  } = useApp();

  const [section, setSection] = useState<'feed' | 'groups' | 'members' | 'messages'>('feed');
  const [feedFilter, setFeedFilter] = useState<
    'Latest' | 'Popular' | 'Following' | 'Q&A' | 'Discussions' | 'Announcements' | 'Challenges'
  >('Latest');

  // Post composer
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [postType, setPostType] = useState<CommunityPost['type']>('Discussion');
  const [category, setCategory] = useState('Web Security');
  const [tagsText, setTagsText] = useState('owasp, learning');
  const [codeSnippet, setCodeSnippet] = useState('');
  const [showCodeInput, setShowCodeInput] = useState(false);
  const [includeSampleImg, setIncludeSampleImg] = useState(false);

  // Interactions
  const [expandedPostId, setExpandedPostId] = useState<string | null>(posts[0]?.id || null);
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});
  const [toast, setToast] = useState('');
  const [reportModalPost, setReportModalPost] = useState<CommunityPost | null>(null);
  const [reportReason, setReportReason] = useState('Off-topic or spam');
  const [selectedMember, setSelectedMember] = useState<CommunityUserSummary | null>(null);
  const [memberSearch, setMemberSearch] = useState('');
  const [activeDmId, setActiveDmId] = useState(dms[0]?.id || '');
  const [dmInput, setDmInput] = useState('');

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2600);
  };

  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    createPost({
      authorId: user.id,
      authorName: user.fullName,
      authorUsername: user.username,
      authorAvatar: user.avatar,
      authorRole: `${user.membership} Member`,
      authorCountry: user.country,
      type: postType,
      category,
      tags: tagsText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      title: title.trim(),
      content: content.trim(),
      codeSnippet: showCodeInput && codeSnippet.trim() ? codeSnippet.trim() : undefined,
      imagePreview: includeSampleImg ? '/src/assets/images/course_web_security_1794945377421.jpg' : undefined,
    });
    setTitle('');
    setContent('');
    setCodeSnippet('');
    setShowCodeInput(false);
    setIncludeSampleImg(false);
    showToast('Post published to CyberHub Community!');
  };

  const filteredPosts = posts
    .filter((p) => {
      if (feedFilter === 'Q&A') return p.type === 'Question';
      if (feedFilter === 'Discussions') return p.type === 'Discussion';
      if (feedFilter === 'Announcements') return p.type === 'Announcement';
      if (feedFilter === 'Challenges') return p.type === 'Challenge';
      if (feedFilter === 'Following') {
        const followedNames = communityUsers.filter((u) => u.isFollowing).map((u) => u.username);
        return followedNames.includes(p.authorUsername) || p.authorUsername === user.username;
      }
      return true;
    })
    .sort((a, b) => (feedFilter === 'Popular' ? b.likes - a.likes : 0));

  const filteredMembers = communityUsers.filter(
    (m) =>
      m.fullName.toLowerCase().includes(memberSearch.toLowerCase()) ||
      m.username.toLowerCase().includes(memberSearch.toLowerCase()) ||
      m.skills.some((s) => s.toLowerCase().includes(memberSearch.toLowerCase()))
  );

  const activeDm = dms.find((d) => d.id === activeDmId) || dms[0];

  return (
    <div className="space-y-6">
      {toast && (
        <div className="fixed bottom-20 md:bottom-6 right-4 z-50 px-4 py-2.5 rounded-xl bg-[#0E9F6E] text-white text-xs font-bold shadow-xl flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          {toast}
        </div>
      )}

      {/* Header & Top Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">Cybersecurity Community</h1>
          <p className="text-xs text-[#5A6B89] mt-1">Share write-ups, ask questions, join study groups, and connect with learners worldwide.</p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'feed', label: 'Feed' },
            { id: 'groups', label: 'Groups' },
            { id: 'members', label: 'Members' },
            { id: 'messages', label: 'Direct Messages' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSection(tab.id as any)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors min-h-[38px] ${
                section === tab.id
                  ? 'bg-gradient-to-r from-[#0B5FFF] to-[#1677FF] text-white'
                  : 'bg-white border border-[#E2E8F0] text-[#5A6B89] hover:text-[#0F172A]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* FEED SECTION */}
      {section === 'feed' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-5">
            {/* Post Composer */}
            <form onSubmit={handleCreatePost} className="cyber-card p-5 space-y-3.5">
              <div className="flex items-center gap-3">
                <SafeImage src={user.avatar} alt={user.fullName} className="w-9 h-9 rounded-full object-cover" />
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Post headline (e.g., How I solved the SQLi lab)..."
                  className="flex-1 h-10 px-3.5 rounded-xl bg-[#F4F7FC] border border-[#E2E8F0] text-sm text-[#0F172A] focus:outline-none focus:border-[#0B5FFF]"
                />
              </div>

              <textarea
                rows={3}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Share a tip, ask a cybersecurity question, or post your study progress..."
                className="w-full p-3.5 rounded-xl bg-[#F4F7FC] border border-[#E2E8F0] text-sm text-[#0F172A] placeholder-[#64748B] focus:outline-none focus:border-[#0B5FFF] focus:bg-white transition-colors"
              />

              {showCodeInput && (
                <textarea
                  rows={3}
                  value={codeSnippet}
                  onChange={(e) => setCodeSnippet(e.target.value)}
                  placeholder="Paste bash command or code snippet..."
                  className="w-full p-3 rounded-xl bg-[#0A1324] border border-[#0B5FFF]/40 font-mono text-xs text-[#38BDF8] placeholder-[#64748B]"
                />
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={postType}
                    onChange={(e) => setPostType(e.target.value as CommunityPost['type'])}
                    className="h-9 px-2.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs text-[#0F172A]"
                  >
                    <option value="Discussion">Discussion</option>
                    <option value="Question">Question</option>
                    <option value="Achievement">Achievement</option>
                    <option value="Challenge">Challenge</option>
                  </select>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="h-9 px-2.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs text-[#0F172A]"
                  >
                    <option>Web Security</option>
                    <option>Linux</option>
                    <option>Networking</option>
                    <option>Ethical Hacking</option>
                    <option>CTF</option>
                  </select>
                  <input
                    type="text"
                    value={tagsText}
                    onChange={(e) => setTagsText(e.target.value)}
                    placeholder="tags..."
                    className="h-9 w-32 px-2.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs text-[#5A6B89]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCodeInput((v) => !v)}
                    className={`h-9 px-2.5 rounded-lg border text-xs flex items-center gap-1 ${
                      showCodeInput ? 'bg-[#0B5FFF]/20 border-[#0B5FFF] text-[#0F172A]' : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#5A6B89]'
                    }`}
                  >
                    <Code2 className="w-3.5 h-3.5" />
                    Code
                  </button>
                  <button
                    type="button"
                    onClick={() => setIncludeSampleImg((v) => !v)}
                    className={`h-9 px-2.5 rounded-lg border text-xs flex items-center gap-1 ${
                      includeSampleImg ? 'bg-[#0B5FFF]/20 border-[#0B5FFF] text-[#0F172A]' : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#5A6B89]'
                    }`}
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                    Image
                  </button>
                </div>

                <button
                  type="submit"
                  className="px-4 h-9 rounded-xl cyber-gradient-btn text-white text-xs font-semibold flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  Publish
                </button>
              </div>
            </form>

            {/* Filter tabs */}
            <div className="flex flex-wrap gap-1.5">
              {(['Latest', 'Popular', 'Following', 'Q&A', 'Discussions', 'Announcements', 'Challenges'] as const).map(
                (tab) => (
                  <button
                    key={tab}
                    onClick={() => setFeedFilter(tab)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors ${
                      feedFilter === tab
                        ? 'bg-[#0B5FFF] text-white'
                        : 'bg-white border border-[#E2E8F0] text-[#5A6B89] hover:text-[#0F172A]'
                    }`}
                  >
                    {tab}
                  </button>
                )
              )}
            </div>

            {/* Posts */}
            <div className="space-y-4">
              {filteredPosts.map((post) => {
                const isExpanded = expandedPostId === post.id;
                return (
                  <article key={post.id} className="cyber-card p-5 space-y-3.5">
                    <div className="flex items-start justify-between gap-3">
                      <button
                        onClick={() => {
                          const found = communityUsers.find((u) => u.username === post.authorUsername);
                          if (found) setSelectedMember(found);
                        }}
                        className="flex items-center gap-3 text-left group"
                      >
                        <SafeImage src={post.authorAvatar} alt={post.authorName} className="w-10 h-10 rounded-full object-cover" />
                        <div>
                          <div className="text-sm font-semibold text-[#0F172A] group-hover:text-[#0B5FFF] transition-colors">
                            {post.authorName}
                          </div>
                          <div className="text-xs text-[#5A6B89]">
                            @{post.authorUsername} · {post.createdAt} · {post.category} · {post.type}
                          </div>
                        </div>
                      </button>
                      <button
                        onClick={() => setReportModalPost(post)}
                        aria-label="Report post"
                        className="text-[#5A6B89] hover:text-[#D97706] p-1.5 rounded-lg"
                      >
                        <Flag className="w-4 h-4" />
                      </button>
                    </div>

                    <div>
                      <h3 className="text-base font-semibold text-[#0F172A]">{post.title}</h3>
                      <p className="text-xs sm:text-sm text-[#5A6B89] mt-1.5 leading-relaxed">{post.content}</p>
                    </div>

                    {post.codeSnippet && (
                      <pre className="p-3.5 rounded-xl bg-[#0A1324] border border-[#E2E8F0] text-xs font-mono text-[#38BDF8] overflow-x-auto">
                        {post.codeSnippet}
                      </pre>
                    )}

                    {post.imagePreview && (
                      <div className="rounded-xl overflow-hidden border border-[#E2E8F0]">
                        <SafeImage src={post.imagePreview} alt={post.title} className="w-full max-h-56 object-cover" />
                      </div>
                    )}

                    {post.tags.length > 0 && (
                      <div className="text-xs text-[#0B5FFF] font-mono">
                        {post.tags.map((tag) => `#${tag}`).join('  ·  ')}
                      </div>
                    )}

                    <div className="pt-2 border-t border-[#E2E8F0] flex items-center justify-between text-xs text-[#5A6B89]">
                      <div className="flex items-center gap-5">
                        <button
                          onClick={() => toggleLikePost(post.id)}
                          className={`flex items-center gap-1.5 hover:text-[#D97706] ${post.likedByMe ? 'text-[#D97706]' : ''}`}
                        >
                          <Heart className="w-4 h-4" />
                          <span className="tabular-nums">{post.likes}</span>
                        </button>
                        <button
                          onClick={() => setExpandedPostId(isExpanded ? null : post.id)}
                          className="flex items-center gap-1.5 hover:text-[#0B5FFF]"
                        >
                          <MessageSquare className="w-4 h-4" />
                          <span className="tabular-nums">{post.comments.length}</span>
                        </button>
                        <button
                          onClick={() => {
                            navigator.clipboard?.writeText(window.location.href);
                            showToast('Post link copied to clipboard!');
                          }}
                          className="flex items-center gap-1.5 hover:text-[#0F172A]"
                        >
                          <Share2 className="w-4 h-4" />
                          <span className="tabular-nums">{post.shares}</span>
                        </button>
                      </div>
                      <button
                        onClick={() => toggleBookmarkPost(post.id)}
                        className={`flex items-center gap-1 hover:text-[#0B5FFF] ${post.bookmarkedByMe ? 'text-[#0B5FFF]' : ''}`}
                      >
                        <Bookmark className="w-4 h-4" />
                        <span>{post.bookmarkedByMe ? 'Saved' : 'Save'}</span>
                      </button>
                    </div>

                    {isExpanded && (
                      <div className="pt-3 border-t border-[#E2E8F0] space-y-3">
                        {post.comments.map((c) => (
                          <div key={c.id} className="p-3 rounded-xl bg-[#F8FAFC] space-y-1">
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-semibold text-[#0F172A]">{c.authorName}</span>
                              <span className="text-[#5A6B89]">{c.createdAt}</span>
                            </div>
                            <p className="text-xs text-[#5A6B89]">{c.content}</p>
                            {c.replies?.map((r) => (
                              <div key={r.id} className="mt-2 ml-4 pl-3 border-l border-[#E2E8F0] text-xs">
                                <span className="font-semibold text-[#0B5FFF]">{r.authorName}: </span>
                                <span className="text-[#5A6B89]">{r.content}</span>
                              </div>
                            ))}
                          </div>
                        ))}

                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            const val = commentInputs[post.id] || '';
                            if (!val.trim()) return;
                            addComment(post.id, val);
                            setCommentInputs((prev) => ({ ...prev, [post.id]: '' }));
                          }}
                          className="flex gap-2"
                        >
                          <input
                            type="text"
                            value={commentInputs[post.id] || ''}
                            onChange={(e) => setCommentInputs((prev) => ({ ...prev, [post.id]: e.target.value }))}
                            placeholder="Write a helpful reply..."
                            className="flex-1 h-9 px-3 rounded-xl bg-[#F4F7FC] border border-[#E2E8F0] text-xs text-[#0F172A]"
                          />
                          <button type="submit" className="px-3.5 h-9 rounded-xl bg-[#0B5FFF] text-white text-xs font-semibold">
                            Reply
                          </button>
                        </form>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </div>

          {/* Right sidebar: Groups & Top Members */}
          <div className="lg:col-span-4 space-y-5">
            <div className="cyber-card p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-[#0F172A]">Active Study Groups</h3>
                <button onClick={() => setSection('groups')} className="text-xs text-[#0B5FFF] hover:underline">
                  All Groups
                </button>
              </div>
              <div className="space-y-2.5">
                {groups.slice(0, 3).map((g) => (
                  <div key={g.id} className="p-3 rounded-xl bg-[#F8FAFC] flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-[#0F172A] truncate">{g.name}</div>
                      <div className="text-[11px] text-[#5A6B89] tabular-nums">{g.membersCount} members · {g.topic}</div>
                    </div>
                    <button
                      onClick={() => toggleJoinGroup(g.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 ${
                        g.joined ? 'bg-[#0E9F6E]/15 text-[#0E9F6E]' : 'bg-[#0B5FFF] text-white'
                      }`}
                    >
                      {g.joined ? 'Joined' : 'Join'}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="cyber-card p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-[#0F172A]">Community Contributors</h3>
                <button onClick={() => setSection('members')} className="text-xs text-[#0B5FFF] hover:underline">
                  Directory
                </button>
              </div>
              <div className="space-y-2.5">
                {communityUsers.slice(0, 4).map((m) => (
                  <div key={m.id} className="flex items-center justify-between gap-2">
                    <button onClick={() => setSelectedMember(m)} className="flex items-center gap-2.5 text-left min-w-0">
                      <SafeImage src={m.avatar} alt={m.fullName} className="w-8 h-8 rounded-full object-cover" />
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-[#0F172A] truncate">{m.fullName}</div>
                        <div className="text-[11px] text-[#5A6B89] truncate">{m.experienceLevel} · {m.country}</div>
                      </div>
                    </button>
                    <button
                      onClick={() => toggleFollowUser(m.id)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium shrink-0 ${
                        m.isFollowing ? 'bg-[#EFF4FD] text-[#0B5FFF]' : 'bg-[#0B5FFF] text-white'
                      }`}
                    >
                      {m.isFollowing ? 'Following' : 'Follow'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* GROUPS SECTION */}
      {section === 'groups' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {groups.map((g) => (
            <div key={g.id} className="cyber-card p-5 flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#0B5FFF]">{g.topic}</span>
                  <span className="text-xs text-[#5A6B89] tabular-nums">{g.membersCount} members</span>
                </div>
                <h3 className="text-base font-bold text-[#0F172A] mt-1">{g.name}</h3>
                <p className="text-xs text-[#5A6B89] mt-1.5 leading-relaxed">{g.description}</p>
              </div>
              <button
                onClick={() => toggleJoinGroup(g.id)}
                className={`w-full py-2.5 rounded-xl text-xs font-semibold ${
                  g.joined
                    ? 'bg-[#0E9F6E]/15 text-[#0E9F6E] border border-[#0E9F6E]/30'
                    : 'cyber-gradient-btn text-white'
                }`}
              >
                {g.joined ? 'Joined Group' : 'Join Study Group'}
              </button>
            </div>
          ))}
        </div>
      )}

      {/* MEMBERS SECTION */}
      {section === 'members' && (
        <div className="space-y-4">
          <div className="relative max-w-md">
            <Search className="w-4 h-4 text-[#5A6B89] absolute left-3.5 top-3" />
            <input
              type="text"
              value={memberSearch}
              onChange={(e) => setMemberSearch(e.target.value)}
              placeholder="Search members by name, @username, or skill..."
              className="w-full h-10 pl-10 pr-4 rounded-xl bg-white border border-[#E2E8F0] text-xs text-[#0F172A]"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredMembers.map((m) => (
              <div key={m.id} className="cyber-card p-5 space-y-3">
                <div className="flex items-center gap-3">
                  <SafeImage src={m.avatar} alt={m.fullName} className="w-12 h-12 rounded-full object-cover" />
                  <div className="min-w-0">
                    <button onClick={() => setSelectedMember(m)} className="text-sm font-bold text-[#0F172A] hover:text-[#0B5FFF] truncate block">
                      {m.fullName}
                    </button>
                    <div className="text-xs text-[#5A6B89]">@{m.username} · {m.country}</div>
                  </div>
                </div>
                <p className="text-xs text-[#5A6B89] line-clamp-2">{m.bio}</p>
                <div className="text-[11px] text-[#0B5FFF]">{m.skills.join(' · ')}</div>
                <div className="flex items-center justify-between pt-2 border-t border-[#E2E8F0] text-xs">
                  <span className="text-[#5A6B89] tabular-nums">{m.followersCount} followers</span>
                  <button
                    onClick={() => toggleFollowUser(m.id)}
                    className={`px-3 py-1.5 rounded-lg font-semibold flex items-center gap-1 ${
                      m.isFollowing ? 'bg-[#EFF4FD] text-[#0B5FFF]' : 'bg-[#0B5FFF] text-white'
                    }`}
                  >
                    {m.isFollowing ? <UserCheck className="w-3.5 h-3.5" /> : <UserPlus className="w-3.5 h-3.5" />}
                    {m.isFollowing ? 'Following' : 'Follow'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* DIRECT MESSAGES SECTION */}
      {section === 'messages' && (
        <div className="cyber-card overflow-hidden grid grid-cols-1 md:grid-cols-12 min-h-[440px]">
          <div className="md:col-span-4 border-b md:border-b-0 md:border-r border-[#E2E8F0] bg-[#F8FAFC] p-3 space-y-1.5">
            <div className="px-2 py-1 text-xs font-semibold text-[#5A6B89] uppercase">Conversations</div>
            {dms.map((dm) => (
              <button
                key={dm.id}
                onClick={() => setActiveDmId(dm.id)}
                className={`w-full p-2.5 rounded-xl flex items-center gap-2.5 text-left ${
                  activeDm?.id === dm.id ? 'bg-[#EFF4FD] text-[#0F172A]' : 'text-[#5A6B89] hover:bg-white'
                }`}
              >
                <SafeImage src={dm.userAvatar} alt={dm.userName} className="w-9 h-9 rounded-full object-cover" />
                <div className="min-w-0">
                  <div className="text-xs font-semibold truncate">{dm.userName}</div>
                  <div className="text-[11px] opacity-70 truncate">
                    {dm.messages[dm.messages.length - 1]?.text}
                  </div>
                </div>
              </button>
            ))}
          </div>

          <div className="md:col-span-8 flex flex-col justify-between p-4">
            {activeDm ? (
              <>
                <div className="pb-3 border-b border-[#E2E8F0] flex items-center gap-2.5">
                  <SafeImage src={activeDm.userAvatar} alt={activeDm.userName} className="w-8 h-8 rounded-full object-cover" />
                  <div className="text-sm font-semibold text-[#0F172A]">{activeDm.userName}</div>
                </div>
                <div className="flex-1 py-4 space-y-3 overflow-y-auto max-h-72">
                  {activeDm.messages.map((m, idx) => (
                    <div
                      key={idx}
                      className={`max-w-[80%] p-3 rounded-2xl text-xs ${
                        m.sender === 'me'
                          ? 'ml-auto bg-[#0B5FFF] text-white'
                          : 'bg-[#F8FAFC] border border-[#E2E8F0] text-[#0F172A]'
                      }`}
                    >
                      <div>{m.text}</div>
                      <div className="text-[10px] opacity-70 mt-1">{m.time}</div>
                    </div>
                  ))}
                </div>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!dmInput.trim()) return;
                    sendDM(activeDm.id, dmInput);
                    setDmInput('');
                  }}
                  className="pt-3 border-t border-[#E2E8F0] flex gap-2"
                >
                  <input
                    type="text"
                    value={dmInput}
                    onChange={(e) => setDmInput(e.target.value)}
                    placeholder={`Message ${activeDm.userName}...`}
                    className="flex-1 h-10 px-3.5 rounded-xl bg-[#F4F7FC] border border-[#E2E8F0] text-xs text-[#0F172A]"
                  />
                  <button type="submit" className="px-4 h-10 rounded-xl cyber-gradient-btn text-white text-xs font-semibold">
                    Send
                  </button>
                </form>
              </>
            ) : (
              <div className="text-xs text-[#5A6B89] flex items-center gap-2">
                <Users className="w-4 h-4" /> Select a conversation
              </div>
            )}
          </div>
        </div>
      )}

      {/* Member Profile Modal */}
      <Modal
        open={!!selectedMember}
        onClose={() => setSelectedMember(null)}
        title={selectedMember?.fullName || 'Member Profile'}
      >
        {selectedMember && (
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <SafeImage src={selectedMember.avatar} alt={selectedMember.fullName} className="w-16 h-16 rounded-full object-cover" />
              <div>
                <div className="text-base font-bold text-[#0F172A]">{selectedMember.fullName}</div>
                <div className="text-xs text-[#5A6B89]">
                  @{selectedMember.username} · {selectedMember.country} · {selectedMember.experienceLevel}
                </div>
              </div>
            </div>
            <p className="text-xs text-[#5A6B89] leading-relaxed">{selectedMember.bio}</p>
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="p-3 rounded-xl bg-[#F8FAFC]">
                <div className="text-base font-bold text-[#0F172A] tabular-nums">{selectedMember.coursesCompleted}</div>
                <div className="text-[11px] text-[#5A6B89]">Courses</div>
              </div>
              <div className="p-3 rounded-xl bg-[#F8FAFC]">
                <div className="text-base font-bold text-[#0F172A] tabular-nums">{selectedMember.certificatesCount}</div>
                <div className="text-[11px] text-[#5A6B89]">Certificates</div>
              </div>
              <div className="p-3 rounded-xl bg-[#F8FAFC]">
                <div className="text-base font-bold text-[#0F172A] tabular-nums">{selectedMember.followersCount}</div>
                <div className="text-[11px] text-[#5A6B89]">Followers</div>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => {
                  toggleFollowUser(selectedMember.id);
                  setSelectedMember({
                    ...selectedMember,
                    isFollowing: !selectedMember.isFollowing,
                    followersCount: selectedMember.isFollowing
                      ? selectedMember.followersCount - 1
                      : selectedMember.followersCount + 1,
                  });
                }}
                className="flex-1 py-2.5 rounded-xl cyber-gradient-btn text-white text-xs font-semibold"
              >
                {selectedMember.isFollowing ? 'Unfollow' : 'Follow Member'}
              </button>
              <button
                onClick={() => {
                  setSelectedMember(null);
                  setSection('messages');
                }}
                className="px-4 py-2.5 rounded-xl bg-[#EFF4FD] text-xs font-semibold text-[#0F172A] flex items-center gap-1.5"
              >
                <Mail className="w-3.5 h-3.5" />
                Message
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Report Modal */}
      <Modal
        open={!!reportModalPost}
        onClose={() => setReportModalPost(null)}
        title="Report Community Post"
      >
        <div className="space-y-4">
          <p className="text-xs text-[#5A6B89]">
            Help keep CyberHub respectful and ethical. Select a reason for reporting this post:
          </p>
          <select
            value={reportReason}
            onChange={(e) => setReportReason(e.target.value)}
            className="w-full h-10 px-3 rounded-xl bg-[#F4F7FC] border border-[#E2E8F0] text-xs text-[#0F172A]"
          >
            <option>Off-topic or spam</option>
            <option>Sharing malicious exploit against real targets</option>
            <option>Harassment or abusive language</option>
          </select>
          <button
            onClick={() => {
              setReportModalPost(null);
              showToast('Report logged for moderation review.');
            }}
            className="w-full py-2.5 rounded-xl bg-[#D97706] text-white text-xs font-bold"
          >
            Submit Report
          </button>
        </div>
      </Modal>
    </div>
  );
};
