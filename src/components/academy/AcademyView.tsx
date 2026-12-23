import React, { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  PlayCircle,
  FileText,
  Award,
  ExternalLink,
  BookOpen,
  Star,
  Users,
  Search,
  ListChecks,
  Clock,
  GraduationCap,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Modal } from '../ui/Primitives';
import { CustomVideoPlayer, LessonCoverPoster } from './CustomVideoPlayer';
import { AcademyCourse, AcademyLesson } from '../../types';

export const AcademyView: React.FC = () => {
  const {
    currentPage,
    courses,
    completedLessonIds,
    selectedCourse,
    setSelectedCourse,
    selectedLesson,
    setSelectedLesson,
    isCourseVideoActive,
    setIsCourseVideoActive,
    markLessonComplete,
    openCourseDetail,
    openLessonReader,
    navigate,
  } = useApp();

  const [pdfCourse, setPdfCourse] = useState<AcademyCourse | null>(null);
  const [lessonQuery, setLessonQuery] = useState('');

  const activeCourse = selectedCourse || courses[0];
  const allLessons = activeCourse ? activeCourse.modules.flatMap((m) => m.lessons) : [];
  const activeLesson =
    allLessons.find((l) => l.id === selectedLesson?.id) || allLessons[0];

  const completedCount = allLessons.filter((l) => completedLessonIds.includes(l.id)).length;
  const progressPct = Math.round((completedCount / Math.max(1, allLessons.length)) * 100);

  const handleWatchLesson = (lesson: AcademyLesson, courseOverride?: AcademyCourse) => {
    if (courseOverride) {
      setSelectedCourse(courseOverride);
    }
    setSelectedLesson(lesson);
    setIsCourseVideoActive(true);
    if (currentPage !== 'course-detail') {
      navigate('course-detail');
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const filteredModules = activeCourse
    ? activeCourse.modules
        .map((mod) => ({
          ...mod,
          lessons: mod.lessons.filter(
            (les) =>
              !lessonQuery.trim() ||
              les.title.toLowerCase().includes(lessonQuery.toLowerCase()) ||
              (les.subtitle || '').toLowerCase().includes(lessonQuery.toLowerCase())
          ),
        }))
        .filter((mod) => mod.lessons.length > 0)
    : [];

  const renderLessonList = (highlightActive: boolean) => (
    <div className="space-y-4">
      {filteredModules.map((mod) => (
        <div key={mod.id} className="cyber-card overflow-hidden">
          <div className="px-4 sm:px-5 py-3.5 bg-[#F8FAFC] border-b border-[#E2E8F0] flex items-center justify-between gap-2">
            <h3 className="text-xs sm:text-sm font-extrabold text-[#0F172A]">{mod.title}</h3>
            <span className="text-[11px] font-semibold text-[#5A6B89] shrink-0 tabular-nums">
              {mod.lessons.length} cashar
            </span>
          </div>

          <div className="divide-y divide-[#E2E8F0]">
            {mod.lessons.map((lesson) => {
              const globalIdx = allLessons.findIndex((l) => l.id === lesson.id);
              const epLabel = String(lesson.episodeNumber ?? globalIdx + 1).padStart(2, '0');
              const done = completedLessonIds.includes(lesson.id);
              const isCurrent = highlightActive && lesson.id === activeLesson?.id;

              return (
                <div
                  key={lesson.id}
                  className={`p-3 sm:px-5 sm:py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors ${
                    isCurrent ? 'bg-[#EFF4FD]' : 'bg-white hover:bg-[#F8FAFC]'
                  }`}
                >
                  <div className="flex items-center gap-3 sm:gap-4 min-w-0 flex-1">
                    {/* Compact Mini Video Screen Thumbnail (No title overlaid on image) */}
                    <div className="w-24 sm:w-32 shrink-0">
                      <LessonCoverPoster
                        lesson={lesson}
                        index={globalIdx}
                        size="xs"
                        onClick={() => handleWatchLesson(lesson)}
                      />
                    </div>

                    {/* Title & Metadata Placed Cleanly Beside the Mini Screen */}
                    <button
                      type="button"
                      onClick={() => handleWatchLesson(lesson)}
                      className="min-w-0 flex-1 text-left space-y-1 focus:outline-none"
                    >
                      <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                        <span className={isCurrent ? 'text-[#0B5FFF]' : 'text-[#5A6B89]'}>
                          {isCurrent ? `Hadda Shidan · Casharka ${epLabel}` : `Casharka ${epLabel}`}
                        </span>
                        <span className="text-[#94A3B8]">·</span>
                        <span className="text-[#5A6B89] font-semibold inline-flex items-center gap-1 tabular-nums">
                          <Clock className="w-3 h-3" />
                          {lesson.duration}
                        </span>
                        {done && (
                          <>
                            <span className="text-[#94A3B8]">·</span>
                            <span className="text-[#0E9F6E] inline-flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              La Dhammeeyay
                            </span>
                          </>
                        )}
                      </div>

                      <div className="text-sm sm:text-base font-bold text-[#0F172A] leading-snug line-clamp-2">
                        {lesson.title}
                      </div>

                      {lesson.subtitle && (
                        <div className="text-xs text-[#5A6B89] truncate">{lesson.subtitle}</div>
                      )}
                    </button>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center gap-2 shrink-0 pl-27 sm:pl-0">
                    <button
                      type="button"
                      onClick={() => handleWatchLesson(lesson)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold min-h-[38px] transition-colors ${
                        isCurrent
                          ? 'bg-[#0B5FFF] text-white'
                          : 'bg-[#EFF4FD] hover:bg-[#E2EBFA] text-[#0B5FFF]'
                      }`}
                    >
                      {isCurrent ? 'Waa Shidan Yahay' : 'Daawo'}
                    </button>
                    <button
                      type="button"
                      onClick={() => openLessonReader(activeCourse, lesson)}
                      className="px-3 py-2 rounded-xl bg-white border border-[#E2E8F0] hover:border-[#0B5FFF] text-xs font-semibold text-[#0F172A] min-h-[38px]"
                    >
                      Slides
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );

  // COURSE DETAIL VIEW (Identical clean list & top player experience for any selected course)
  if (currentPage === 'course-detail' && activeCourse && activeLesson) {
    return (
      <div className="space-y-6 w-full">
        {/* Top Breadcrumb & Course PDF */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              setIsCourseVideoActive(false);
              setLessonQuery('');
              navigate('academy');
            }}
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#5A6B89] hover:text-[#0F172A] min-h-[36px]"
          >
            <ArrowLeft className="w-4 h-4" />
            Dib ugu noqo Koorsooyinka
          </button>

          {activeCourse.pdfUrl && (
            <button
              type="button"
              onClick={() => setPdfCourse(activeCourse)}
              className="px-3.5 py-2 rounded-xl bg-[#EFF4FD] border border-[#0B5FFF]/30 hover:border-[#0B5FFF] text-xs font-bold text-[#0B5FFF] flex items-center gap-1.5 min-h-[40px]"
            >
              <FileText className="w-4 h-4" />
              Akhri Buugga (PDF)
            </button>
          )}
        </div>

        {/* IF A LESSON HAS BEEN CLICKED: Show ONE active video at the top with its title above it */}
        {isCourseVideoActive ? (
          <CustomVideoPlayer
            lesson={activeLesson}
            allLessons={allLessons}
            onSelectLesson={(les) => handleWatchLesson(les)}
            isCompleted={completedLessonIds.includes(activeLesson.id)}
            onToggleComplete={() => markLessonComplete(activeLesson.id, activeCourse.id)}
            onOpenSlides={() => openLessonReader(activeCourse, activeLesson)}
            onClosePlayer={() => setIsCourseVideoActive(false)}
          />
        ) : (
          /* BEFORE ANY LESSON IS CLICKED: Clean International Course Overview Banner */
          <section className="cyber-card p-5 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 space-y-3.5">
              <div className="text-xs font-mono font-bold text-[#0B5FFF] uppercase tracking-wider">
                {activeCourse.academyLevel || 'LEVEL 01 – BEGINNER'} · {allLessons.length} CASHAR · {activeCourse.duration}
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] leading-tight">
                {activeCourse.title}
              </h1>
              <p className="text-xs sm:text-sm text-[#5A6B89] leading-relaxed">
                {activeCourse.description}
              </p>
              <div className="flex flex-wrap items-center gap-4 text-xs text-[#5A6B89]">
                <span className="flex items-center gap-1 text-[#D97706] font-bold">
                  <Star className="w-4 h-4 fill-[#F59E0B]" />
                  {activeCourse.rating}
                </span>
                <span className="flex items-center gap-1 tabular-nums">
                  <Users className="w-4 h-4" />
                  {activeCourse.studentsCount.toLocaleString()} arday
                </span>
                <span>
                  Macallinka: <strong className="text-[#0F172A]">{activeCourse.instructor.name}</strong>
                </span>
              </div>

              <div className="pt-1 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => handleWatchLesson(activeLesson)}
                  className="px-5 py-3 rounded-xl cyber-gradient-btn text-white text-xs sm:text-sm font-bold flex items-center gap-2 min-h-[44px]"
                >
                  <PlayCircle className="w-4 h-4" />
                  Bilow Casharka {String(activeLesson.episodeNumber ?? 1).padStart(2, '0')}
                </button>
                <button
                  type="button"
                  onClick={() => openLessonReader(activeCourse, activeLesson)}
                  className="px-4 py-3 rounded-xl bg-[#EFF4FD] border border-[#0B5FFF]/25 text-xs sm:text-sm font-bold text-[#0B5FFF] hover:bg-[#E2EBFA] flex items-center gap-2 min-h-[44px]"
                >
                  <BookOpen className="w-4 h-4" />
                  Slides & Tababarka
                </button>
              </div>
            </div>

            <div className="lg:col-span-5">
              <LessonCoverPoster
                lesson={activeLesson}
                index={Math.max(0, allLessons.findIndex((l) => l.id === activeLesson.id))}
                size="lg"
                onClick={() => handleWatchLesson(activeLesson)}
              />
            </div>
          </section>
        )}

        {/* Course Progress Bar + Curriculum Search */}
        <div className="cyber-card p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5 flex-1">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-bold text-[#0F172A]">
                Manhajka Koorsada ({completedCount}/{allLessons.length} cashar la dhammeeyay)
              </span>
              <span className="font-extrabold text-[#0E9F6E] tabular-nums">{progressPct}%</span>
            </div>
            <div className="h-2 rounded-full bg-[#EFF4FD] overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#0B5FFF] to-[#0E9F6E] transition-all duration-300"
                style={{ width: `${Math.max(4, progressPct)}%` }}
              />
            </div>
          </div>

          <div className="relative w-full md:w-72 shrink-0">
            <Search className="w-4 h-4 text-[#5A6B89] absolute left-3.5 top-3" />
            <input
              type="text"
              value={lessonQuery}
              onChange={(e) => setLessonQuery(e.target.value)}
              placeholder="Raadi cashar..."
              className="w-full h-10 pl-10 pr-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs text-[#0F172A]"
            />
          </div>
        </div>

        {/* Clean International Curriculum List (Compact screen on left, title beside it) */}
        {renderLessonList(isCourseVideoActive)}

        {/* Learning Objectives, Capstone & References */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-6 cyber-card p-5 space-y-3">
            <h3 className="text-base font-bold text-[#0F172A] flex items-center gap-2">
              <ListChecks className="w-4 h-4 text-[#0B5FFF]" />
              Ujeeddooyinka Koorsada
            </h3>
            <ul className="space-y-2 text-xs sm:text-sm text-[#5A6B89]">
              {activeCourse.learningObjectives.map((obj) => (
                <li key={obj} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#0E9F6E] shrink-0 mt-0.5" />
                  <span>{obj}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-6 space-y-4">
            {activeCourse.capstoneProject && (
              <div className="cyber-card p-5 space-y-2 border-[#0E9F6E]/30">
                <h3 className="text-base font-bold text-[#0E9F6E] flex items-center gap-2">
                  <Award className="w-4 h-4" />
                  Mashruuca Dhammaystirka (Capstone)
                </h3>
                <p className="text-xs sm:text-sm text-[#5A6B89] leading-relaxed">
                  {activeCourse.capstoneProject}
                </p>
              </div>
            )}

            {activeCourse.references && activeCourse.references.length > 0 && (
              <div className="cyber-card p-5 space-y-3">
                <h3 className="text-sm font-bold text-[#0F172A]">Xigashooyinka Rasmiga ah</h3>
                <div className="flex flex-wrap gap-2">
                  {activeCourse.references.map((ref) => (
                    <a
                      key={ref.url}
                      href={ref.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs text-[#5A6B89] hover:text-[#0B5FFF] hover:border-[#0B5FFF]/40 transition-colors"
                    >
                      <span>{ref.title}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <Modal
          open={Boolean(pdfCourse?.pdfUrl)}
          onClose={() => setPdfCourse(null)}
          title={`${pdfCourse?.title || ''} — Buugga PDF`}
          maxWidth="max-w-4xl"
        >
          <div className="h-[70vh] w-full rounded-xl overflow-hidden border border-[#E2E8F0] bg-[#F4F7FC]">
            {pdfCourse?.pdfUrl && (
              <iframe src={pdfCourse.pdfUrl} title={pdfCourse.title} className="w-full h-full" />
            )}
          </div>
        </Modal>
      </div>
    );
  }

  // ACADEMY HOMEPAGE: Both Official Courses Showcased Side by Side
  const totalAcademyLessons = courses.reduce(
    (sum, c) => sum + c.modules.reduce((mSum, m) => mSum + m.lessons.length, 0),
    0
  );

  return (
    <div className="space-y-6 w-full">
      {/* Academy Header Banner */}
      <section className="rounded-3xl cyber-hero-blue p-6 sm:p-8 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2.5 max-w-2xl">
          <div className="text-xs font-mono font-bold uppercase tracking-wider text-[#7DD3FC] flex items-center gap-2">
            <GraduationCap className="w-4 h-4" />
            AKADEEMIYADA CYBERHUB · {courses.length} KOORSO · {totalAcademyLessons} CASHAR
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white leading-tight">
            Koorsooyinka Amniga Internet-ka & Ethical Hacking
          </h1>
          <p className="text-xs sm:text-sm text-white/85 leading-relaxed">
            Dooro koorsada aad rabto si aad u gasho manhajkeeda nidaamsan, muuqaallada cashar-casharka ah, iyo slides-ka tababarka.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 shrink-0">
          <div className="rounded-2xl bg-white/10 border border-white/15 px-4 py-3 text-center">
            <div className="text-xl sm:text-2xl font-extrabold text-white tabular-nums">
              {courses.length}
            </div>
            <div className="text-[11px] font-semibold text-[#BAE6FD]">Koorsooyin</div>
          </div>
          <div className="rounded-2xl bg-white/10 border border-white/15 px-4 py-3 text-center">
            <div className="text-xl sm:text-2xl font-extrabold text-[#34D399] tabular-nums">
              {completedLessonIds.length}/{totalAcademyLessons}
            </div>
            <div className="text-[11px] font-semibold text-[#BAE6FD]">Casharro Dhammaystiran</div>
          </div>
        </div>
      </section>

      {/* Equal 2-Column Showcase Grid for Course 1 & Course 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {courses.map((course, courseIdx) => {
          const courseLessons = course.modules.flatMap((m) => m.lessons);
          const doneCount = courseLessons.filter((l) => completedLessonIds.includes(l.id)).length;
          const pct = Math.round((doneCount / Math.max(1, courseLessons.length)) * 100);
          const firstOrNextLesson =
            courseLessons.find((l) => !completedLessonIds.includes(l.id)) || courseLessons[0];

          return (
            <article
              key={course.id}
              className="cyber-card p-5 sm:p-6 flex flex-col justify-between gap-5 hover:border-[#0B5FFF]/40 transition-colors"
            >
              <div className="space-y-4">
                {/* Clean Non-YouTube Course Poster (No title overlaid on image) */}
                {firstOrNextLesson && (
                  <LessonCoverPoster
                    lesson={firstOrNextLesson}
                    index={courseIdx === 0 ? 0 : 12}
                    size="sm"
                    onClick={() => openCourseDetail(course)}
                  />
                )}

                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-mono font-bold text-[#0B5FFF] uppercase tracking-wider">
                      {course.academyLevel || `COURSE 0${courseIdx + 1}`} · {courseLessons.length} CASHAR · {course.duration}
                    </span>
                    <span className="flex items-center gap-1 text-[#D97706] font-bold tabular-nums">
                      <Star className="w-3.5 h-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                      {course.rating}
                    </span>
                  </div>

                  <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F172A] leading-snug">
                    {course.title}
                  </h2>

                  <p className="text-xs sm:text-sm text-[#5A6B89] leading-relaxed line-clamp-3">
                    {course.description}
                  </p>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-[#5A6B89] pt-0.5">
                    <span className="flex items-center gap-1.5 tabular-nums">
                      <Users className="w-3.5 h-3.5 text-[#0B5FFF]" />
                      {course.studentsCount.toLocaleString()} arday
                    </span>
                    <span>
                      Qaybaha: <strong className="text-[#0F172A]">{course.modules.length} Module</strong>
                    </span>
                    <span>
                      Heerka: <strong className="text-[#0F172A]">{course.difficulty}</strong>
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-4 pt-2 border-t border-[#E2E8F0]">
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-semibold text-[#5A6B89] tabular-nums">
                    <span>Horumarka Koorsada</span>
                    <span className="text-[#0E9F6E] font-bold">
                      {pct}% ({doneCount}/{courseLessons.length})
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[#EFF4FD] overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#0B5FFF] to-[#0E9F6E] transition-all duration-300"
                      style={{ width: `${Math.max(4, pct)}%` }}
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => openCourseDetail(course)}
                    className="px-5 py-2.5 rounded-xl cyber-gradient-btn text-white text-xs sm:text-sm font-bold flex items-center gap-2 min-h-[42px]"
                  >
                    <PlayCircle className="w-4 h-4" />
                    Gal Koorsada ({courseLessons.length} Cashar)
                  </button>

                  {firstOrNextLesson && (
                    <button
                      type="button"
                      onClick={() => openLessonReader(course, firstOrNextLesson)}
                      className="px-4 py-2.5 rounded-xl bg-[#EFF4FD] border border-[#0B5FFF]/25 text-xs sm:text-sm font-bold text-[#0B5FFF] hover:bg-[#E2EBFA] flex items-center gap-1.5 min-h-[42px]"
                    >
                      <BookOpen className="w-4 h-4" />
                      Slides & Lab-ka
                    </button>
                  )}

                  {course.pdfUrl && (
                    <button
                      type="button"
                      onClick={() => setPdfCourse(course)}
                      className="px-3.5 py-2.5 rounded-xl bg-white border border-[#E2E8F0] hover:border-[#0B5FFF] text-xs font-bold text-[#0F172A] flex items-center gap-1.5 min-h-[42px]"
                    >
                      <FileText className="w-4 h-4 text-[#0B5FFF]" />
                      Buugga PDF
                    </button>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <Modal
        open={Boolean(pdfCourse?.pdfUrl)}
        onClose={() => setPdfCourse(null)}
        title={`${pdfCourse?.title || ''} — Buugga PDF`}
        maxWidth="max-w-4xl"
      >
        <div className="h-[70vh] w-full rounded-xl overflow-hidden border border-[#E2E8F0] bg-[#F4F7FC]">
          {pdfCourse?.pdfUrl && (
            <iframe src={pdfCourse.pdfUrl} title={pdfCourse.title} className="w-full h-full" />
          )}
        </div>
      </Modal>
    </div>
  );
};

