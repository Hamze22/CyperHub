import React, { useState, useRef } from 'react';
import {
  ThumbsUp,
  MessageCircle,
  Bookmark,
  Share2,
  Flag,
  Send,
  Users,
  Search,
  Code2,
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
    sharePost,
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

  // Facebook-style text-only composer (no images)
  const [content, setContent] = useState('');
  const [postType, setPostType] = useState<CommunityPost['type']>('Discussion');
  const [category, setCategory] = useState('Web Security');
  const [codeSnippet, setCodeSnippet] = useState('');
  const [showCodeInput, setShowCodeInput] = useState(false);

  // Interactions
  const [expandedPostId, setExpandedPostId] = useState<string | null>(posts[0]?.id || null);
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});
  const commentInputRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const [toast, setToast] = useState('');
  const [reportModalPost, setReportModalPost] = useState<CommunityPost | null>(null);
  const [reportReason, setReportReason] = useState('Off-topic or spam');
  const [selectedMember, setSelectedMember] = useState<CommunityUserSummary | null>(null);
  const [memberSearch, setMemberSearch] = useState('');
  const [activeDmId, setActiveDmId] = useState(dms[0]?.id || '');
  const [dmInput, setDmInput] = useState('');

  const firstName = user.fullName.split(' ')[0] || user.username;

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2600);
  };

  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    createPost({
      authorId: user.id,
      authorName: user.fullName,
      authorUsername: user.username,
      authorAvatar: user.avatar,
      authorRole: `${user.membership} Member`,
      authorCountry: user.country,
      type: postType,
      category,
      tags: [],
      title: '',
      content: content.trim(),
      codeSnippet: showCodeInput && codeSnippet.trim() ? codeSnippet.trim() : undefined,
    });
    setContent('');
    setCodeSnippet('');
    setShowCodeInput(false);
    showToast('Qoraalkaaga waa la soo dhigay!');
  };

  const handleSharePost = async (post: CommunityPost) => {
    sharePost(post.id);
    const shareText = post.title ? `${post.title}\n\n${post.content}` : post.content;
    if (navigator.share) {
      try {
        await navigator.share({
          title: post.authorName,
          text: shareText,
          url: window.location.href,
        });
        showToast('Qoraalka waa la wadaagay!');
        return;
      } catch {
        // Fallback to clipboard copy
      }
    }
    try {
      await navigator.clipboard?.writeText(`${shareText}\n\n${window.location.href}`);
    } catch {
      // Ignore clipboard failures
    }
    showToast('Link-ka qoraalka waa la koobiyay!');
  };

  const handleFocusComment = (postId: string) => {
    setExpandedPostId(postId);
    setTimeout(() => {
      commentInputRefs.current[postId]?.focus();
    }, 60);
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
          <h1 className="text-2xl font-bold text-[#0F172A]">Bulshada CyberHub</h1>
          <p className="text-xs text-[#5A6B89] mt-1">
            Qor fikradahaaga, weydii su’aalo, oo ka qaybgal doodaha amniga internet-ka (Like · Comment · Share).
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'feed', label: 'Qoraallada' },
            { id: 'groups', label: 'Kooxaha' },
            { id: 'members', label: 'Xubnaha' },
            { id: 'messages', label: 'Fariimaha' },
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

      {/* FEED SECTION (Facebook-style text-only feed) */}
      {section === 'feed' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-4">
            {/* Facebook-style Text Composer (Zero images) */}
            <form onSubmit={handleCreatePost} className="cyber-card p-4 sm:p-5 space-y-3">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-[#0B5FFF] text-white font-bold text-sm flex items-center justify-center shrink-0">
                  {user.fullName
                    .split(' ')
                    .map((w) => w[0])
                    .join('')
                    .slice(0, 2)
                    .toUpperCase()}
                </div>

                <textarea
                  rows={3}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder={`Maxaa maskaxdaada ku jira, ${firstName}? Qor su'aal, talo, ama waxaad maanta baratay...`}
                  className="flex-1 p-3.5 rounded-2xl bg-[#F0F2F5] border border-transparent text-sm text-[#0F172A] placeholder-[#64748B] focus:outline-none focus:border-[#0B5FFF]/40 focus:bg-white transition-colors resize-none"
                />
              </div>

              {showCodeInput && (
                <textarea
                  rows={3}
                  value={codeSnippet}
                  onChange={(e) => setCodeSnippet(e.target.value)}
                  placeholder="Ku dar amar terminal ama code snippet..."
                  className="w-full p-3 rounded-xl bg-[#0A1324] border border-[#0B5FFF]/40 font-mono text-xs text-[#38BDF8] placeholder-[#64748B]"
                />
              )}

              <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-[#E2E8F0]">
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={postType}
                    onChange={(e) => setPostType(e.target.value as CommunityPost['type'])}
                    className="h-9 px-2.5 rounded-xl bg-[#F0F2F5] text-xs font-semibold text-[#0F172A] focus:outline-none"
                  >
                    <option value="Discussion">Dood &amp; Talo</option>
                    <option value="Question">Su&apos;aal</option>
                    <option value="Achievement">Guul</option>
                    <option value="Challenge">Tartan</option>
                  </select>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="h-9 px-2.5 rounded-xl bg-[#F0F2F5] text-xs font-semibold text-[#0F172A] focus:outline-none"
                  >
                    <option>Web Security</option>
                    <option>Ethical Hacking</option>
                    <option>Linux</option>
                    <option>Networking</option>
                    <option>CTF</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => setShowCodeInput((v) => !v)}
                    className={`h-9 px-3 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                      showCodeInput
                        ? 'bg-[#EFF4FD] text-[#0B5FFF] border border-[#0B5FFF]/30'
                        : 'bg-[#F0F2F5] text-[#5A6B89] hover:text-[#0F172A]'
                    }`}
                  >
                    <Code2 className="w-3.5 h-3.5" />
                    Koodh
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={!content.trim()}
                  className="px-5 h-9 rounded-xl cyber-gradient-btn disabled:opacity-50 text-white text-xs font-bold flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  Soo dhig
                </button>
              </div>
            </form>

            {/* Filter tabs */}
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'Latest', label: 'Ugu Dambeeyay' },
                  { id: 'Popular', label: 'Ugu Caansan' },
                  { id: 'Following', label: 'Kuwaad Raacday' },
                  { id: 'Q&A', label: "Su'aalo" },
                  { id: 'Discussions', label: 'Doodo' },
                  { id: 'Announcements', label: 'Ogeysiisyo' },
                  { id: 'Challenges', label: 'Tartamo' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setFeedFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                    feedFilter === tab.id
                      ? 'bg-[#0B5FFF] text-white'
                      : 'bg-white border border-[#E2E8F0] text-[#5A6B89] hover:text-[#0F172A]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Text-Only Facebook-Style Posts */}
            <div className="space-y-4">
              {filteredPosts.map((post) => {
                const isExpanded = expandedPostId === post.id;
                const initials = post.authorName
                  .split(' ')
                  .map((w) => w[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase();

                return (
                  <article key={post.id} className="cyber-card p-4 sm:p-5 space-y-3">
                    {/* Post Author Header */}
                    <div className="flex items-start justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          const found = communityUsers.find((u) => u.username === post.authorUsername);
                          if (found) setSelectedMember(found);
                        }}
                        className="flex items-center gap-3 text-left group"
                      >
                        <div className="w-10 h-10 rounded-full bg-[#EFF4FD] border border-[#0B5FFF]/20 text-[#0B5FFF] font-extrabold text-xs flex items-center justify-center shrink-0">
                          {initials}
                        </div>
                        <div>
                          <div className="text-sm font-bold text-[#0F172A] group-hover:text-[#0B5FFF] transition-colors">
                            {post.authorName}
                          </div>
                          <div className="text-xs text-[#5A6B89]">
                            {post.createdAt} · {post.category} · {post.type}
                          </div>
                        </div>
                      </button>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => toggleBookmarkPost(post.id)}
                          aria-label="Save post"
                          className={`p-1.5 rounded-lg transition-colors ${
                            post.bookmarkedByMe ? 'text-[#0B5FFF] bg-[#EFF4FD]' : 'text-[#5A6B89] hover:bg-[#F0F2F5]'
                          }`}
                        >
                          <Bookmark className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setReportModalPost(post)}
                          aria-label="Report post"
                          className="text-[#5A6B89] hover:text-[#D97706] hover:bg-[#F0F2F5] p-1.5 rounded-lg transition-colors"
                        >
                          <Flag className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Pure Text Post Body (No images) */}
                    <div className="space-y-1.5">
                      {post.title && (
                        <h3 className="text-base font-bold text-[#0F172A] leading-snug">{post.title}</h3>
                      )}
                      <p className="text-sm sm:text-[15px] text-[#0F172A] leading-relaxed whitespace-pre-line">
                        {post.content}
                      </p>
                    </div>

                    {post.codeSnippet && (
                      <pre className="p-3.5 rounded-xl bg-[#0A1324] border border-[#E2E8F0] text-xs font-mono text-[#38BDF8] overflow-x-auto">
                        {post.codeSnippet}
                      </pre>
                    )}

                    {post.tags.length > 0 && (
                      <div className="text-xs text-[#0B5FFF] font-semibold">
                        {post.tags.map((tag) => `#${tag}`).join('  ')}
                      </div>
                    )}

                    {/* Facebook-Style Counts Row */}
                    <div className="flex items-center justify-between text-xs text-[#5A6B89] pt-1">
                      <button
                        type="button"
                        onClick={() => toggleLikePost(post.id)}
                        className="inline-flex items-center gap-1.5 hover:underline"
                      >
                        <span className="w-5 h-5 rounded-full bg-[#0B5FFF] text-white inline-flex items-center justify-center">
                          <ThumbsUp className="w-3 h-3" />
                        </span>
                        <span className="tabular-nums font-medium">{post.likes}</span>
                      </button>

                      <div className="flex items-center gap-3 tabular-nums">
                        <button
                          type="button"
                          onClick={() => setExpandedPostId(isExpanded ? null : post.id)}
                          className="hover:underline"
                        >
                          {post.comments.length} faallo
                        </button>
                        <span>{post.shares} wadaag</span>
                      </div>
                    </div>

                    {/* Facebook-Style Equal 3-Button Action Bar: Like · Faallo · Wadaag */}
                    <div className="grid grid-cols-3 border-t border-b border-[#E2E8F0] py-1 gap-1">
                      <button
                        type="button"
                        onClick={() => toggleLikePost(post.id)}
                        className={`flex items-center justify-center gap-2 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors ${
                          post.likedByMe
                            ? 'text-[#0B5FFF] bg-[#EFF4FD]'
                            : 'text-[#5A6B89] hover:bg-[#F0F2F5] hover:text-[#0F172A]'
                        }`}
                      >
                        <ThumbsUp className={`w-4 h-4 ${post.likedByMe ? 'fill-[#0B5FFF]' : ''}`} />
                        <span>Jeclow</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleFocusComment(post.id)}
                        className="flex items-center justify-center gap-2 py-2 rounded-xl text-xs sm:text-sm font-bold text-[#5A6B89] hover:bg-[#F0F2F5] hover:text-[#0F172A] transition-colors"
                      >
                        <MessageCircle className="w-4 h-4" />
                        <span>Faallo</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleSharePost(post)}
                        className="flex items-center justify-center gap-2 py-2 rounded-xl text-xs sm:text-sm font-bold text-[#5A6B89] hover:bg-[#F0F2F5] hover:text-[#0F172A] transition-colors"
                      >
                        <Share2 className="w-4 h-4" />
                        <span>Wadaag</span>
                      </button>
                    </div>

                    {/* Comments & Replies */}
                    {isExpanded && (
                      <div className="pt-1 space-y-3">
                        {post.comments.map((c) => (
                          <div key={c.id} className="space-y-2">
                            <div className="inline-block max-w-full rounded-2xl bg-[#F0F2F5] px-3.5 py-2.5 space-y-0.5">
                              <div className="flex items-center gap-2 text-xs">
                                <span className="font-bold text-[#0F172A]">{c.authorName}</span>
                                <span className="text-[11px] text-[#5A6B89]">{c.createdAt}</span>
                              </div>
                              <p className="text-xs sm:text-sm text-[#0F172A] leading-relaxed">{c.content}</p>
                            </div>
                            {c.replies?.map((r) => (
                              <div key={r.id} className="ml-5 pl-3 border-l-2 border-[#E2E8F0]">
                                <div className="inline-block rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] px-3 py-2 text-xs">
                                  <span className="font-bold text-[#0B5FFF]">{r.authorName} </span>
                                  <span className="text-[#0F172A]">{r.content}</span>
                                </div>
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
                          className="flex items-center gap-2 pt-1"
                        >
                          <div className="w-8 h-8 rounded-full bg-[#0B5FFF] text-white font-bold text-[11px] flex items-center justify-center shrink-0">
                            {user.fullName
                              .split(' ')
                              .map((w) => w[0])
                              .join('')
                              .slice(0, 2)
                              .toUpperCase()}
                          </div>
                          <input
                            ref={(el) => {
                              commentInputRefs.current[post.id] = el;
                            }}
                            type="text"
                            value={commentInputs[post.id] || ''}
                            onChange={(e) =>
                              setCommentInputs((prev) => ({ ...prev, [post.id]: e.target.value }))
                            }
                            placeholder="Qor faallo..."
                            className="flex-1 h-9 px-3.5 rounded-full bg-[#F0F2F5] text-xs sm:text-sm text-[#0F172A] placeholder-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]/30"
                          />
                          <button
                            type="submit"
                            className="px-3.5 h-9 rounded-full bg-[#0B5FFF] hover:bg-[#004AE0] text-white text-xs font-bold shrink-0"
                          >
                            Dir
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
                <h3 className="text-sm font-semibold text-[#0F172A]">Kooxaha Waxbarashada</h3>
                <button onClick={() => setSection('groups')} className="text-xs text-[#0B5FFF] hover:underline">
                  Dhammaan
                </button>
              </div>
              <div className="space-y-2.5">
                {groups.slice(0, 3).map((g) => (
                  <div key={g.id} className="p-3 rounded-xl bg-[#F8FAFC] flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-[#0F172A] truncate">{g.name}</div>
                      <div className="text-[11px] text-[#5A6B89] tabular-nums">{g.membersCount} xubnood · {g.topic}</div>
                    </div>
                    <button
                      onClick={() => toggleJoinGroup(g.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 ${
                        g.joined ? 'bg-[#0E9F6E]/15 text-[#0E9F6E]' : 'bg-[#0B5FFF] text-white'
                      }`}
                    >
                      {g.joined ? 'Ku biirtay' : 'Ku biir'}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="cyber-card p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-[#0F172A]">Xubnaha Firfircoon</h3>
                <button onClick={() => setSection('members')} className="text-xs text-[#0B5FFF] hover:underline">
                  Liiska
                </button>
              </div>
              <div className="space-y-2.5">
                {communityUsers.slice(0, 4).map((m) => (
                  <div key={m.id} className="flex items-center justify-between gap-2">
                    <button onClick={() => setSelectedMember(m)} className="flex items-center gap-2.5 text-left min-w-0">
                      <div className="w-8 h-8 rounded-full bg-[#EFF4FD] text-[#0B5FFF] font-bold text-[11px] flex items-center justify-center shrink-0">
                        {m.fullName
                          .split(' ')
                          .map((w) => w[0])
                          .join('')
                          .slice(0, 2)
                          .toUpperCase()}
                      </div>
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
                      {m.isFollowing ? 'Waad raacday' : 'Raac'}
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
                  <span className="text-xs text-[#5A6B89] tabular-nums">{g.membersCount} xubnood</span>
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
                {g.joined ? 'Waad ku biirtay Kooxda' : 'Ku biir Kooxda'}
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
              placeholder="Ka raadi xubnaha magac, @username, ama xirfad..."
              className="w-full h-10 pl-10 pr-4 rounded-xl bg-white border border-[#E2E8F0] text-xs text-[#0F172A]"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredMembers.map((m) => (
              <div key={m.id} className="cyber-card p-5 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-[#EFF4FD] text-[#0B5FFF] font-extrabold text-sm flex items-center justify-center shrink-0">
                    {m.fullName
                      .split(' ')
                      .map((w) => w[0])
                      .join('')
                      .slice(0, 2)
                      .toUpperCase()}
                  </div>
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
                  <span className="text-[#5A6B89] tabular-nums">{m.followersCount} raacayaal</span>
                  <button
                    onClick={() => toggleFollowUser(m.id)}
                    className={`px-3 py-1.5 rounded-lg font-semibold flex items-center gap-1 ${
                      m.isFollowing ? 'bg-[#EFF4FD] text-[#0B5FFF]' : 'bg-[#0B5FFF] text-white'
                    }`}
                  >
                    {m.isFollowing ? <UserCheck className="w-3.5 h-3.5" /> : <UserPlus className="w-3.5 h-3.5" />}
                    {m.isFollowing ? 'Waad raacday' : 'Raac'}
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
            <div className="px-2 py-1 text-xs font-semibold text-[#5A6B89] uppercase">Sheekooyinka</div>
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
                    placeholder={`Fariin u dir ${activeDm.userName}...`}
                    className="flex-1 h-10 px-3.5 rounded-xl bg-[#F4F7FC] border border-[#E2E8F0] text-xs text-[#0F172A]"
                  />
                  <button type="submit" className="px-4 h-10 rounded-xl cyber-gradient-btn text-white text-xs font-semibold">
                    Dir
                  </button>
                </form>
              </>
            ) : (
              <div className="text-xs text-[#5A6B89] flex items-center gap-2">
                <Users className="w-4 h-4" /> Dooro sheeko aad furto
              </div>
            )}
          </div>
        </div>
      )}

      {/* Member Profile Modal */}
      <Modal
        open={!!selectedMember}
        onClose={() => setSelectedMember(null)}
        title={selectedMember?.fullName || 'Xogta Xubinta'}
      >
        {selectedMember && (
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-[#EFF4FD] text-[#0B5FFF] font-extrabold text-lg flex items-center justify-center shrink-0">
                {selectedMember.fullName
                  .split(' ')
                  .map((w) => w[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase()}
              </div>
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
                <div className="text-[11px] text-[#5A6B89]">Koorsooyin</div>
              </div>
              <div className="p-3 rounded-xl bg-[#F8FAFC]">
                <div className="text-base font-bold text-[#0F172A] tabular-nums">{selectedMember.certificatesCount}</div>
                <div className="text-[11px] text-[#5A6B89]">Shahaadooyin</div>
              </div>
              <div className="p-3 rounded-xl bg-[#F8FAFC]">
                <div className="text-base font-bold text-[#0F172A] tabular-nums">{selectedMember.followersCount}</div>
                <div className="text-[11px] text-[#5A6B89]">Raacayaal</div>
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
                {selectedMember.isFollowing ? 'Ka noqo raacidda' : 'Raac Xubinta'}
              </button>
              <button
                onClick={() => {
                  setSelectedMember(null);
                  setSection('messages');
                }}
                className="px-4 py-2.5 rounded-xl bg-[#EFF4FD] text-xs font-semibold text-[#0F172A] flex items-center gap-1.5"
              >
                <Mail className="w-3.5 h-3.5" />
                Fariin
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Report Modal */}
      <Modal
        open={!!reportModalPost}
        onClose={() => setReportModalPost(null)}
        title="Ka warbixi Qoraalkan"
      >
        <div className="space-y-4">
          <p className="text-xs text-[#5A6B89]">
            Naga caawi in bulshada CyberHub ay ahaato mid ixtiraam iyo anshax leh. Dooro sababta aad uga warbixinayso:
          </p>
          <select
            value={reportReason}
            onChange={(e) => setReportReason(e.target.value)}
            className="w-full h-10 px-3 rounded-xl bg-[#F4F7FC] border border-[#E2E8F0] text-xs text-[#0F172A]"
          >
            <option>Mawduuca ka baxsan ama xayeysiis (Spam)</option>
            <option>Wadaagidda weerar khatar ah oo ka dhan ah bartilmaameed dhab ah</option>
            <option>Hadallo xadgudub ama aflagaaddo ah</option>
          </select>
          <button
            onClick={() => {
              setReportModalPost(null);
              showToast('Warbixintaada waa la gudbiyay, waana la eegayaa.');
            }}
            className="w-full py-2.5 rounded-xl bg-[#D97706] text-white text-xs font-bold"
          >
            Gudbi Warbixinta
          </button>
        </div>
      </Modal>
    </div>
  );
};
