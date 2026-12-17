import React, { useState, useRef } from 'react';
import { professionRolesData } from '../data/professionsData';
import type { ProfessionRole } from '../types';
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Check, X, ArrowRight } from 'lucide-react';
import { StickerPill } from './decorations/DecorativeSVGs';

export const ProfessionCatalog: React.FC = () => {
  const strip = useRef<HTMLDivElement>(null);
  const [showAllRoles, setShowAllRoles] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedRole, setSelectedRole] = useState<ProfessionRole | null>(null);

  const categories = [
    { id: 'all', label: 'Все роли' },
    { id: 'community', label: 'Госслужба' },
    { id: 'projects', label: 'НКО' },
    { id: 'infrastructure', label: 'Отраслевая молодежная политика' },
    { id: 'media', label: 'Досуг, медиа и творческие индустрии' },
    { id: 'education', label: 'Образование' },
  ];

  const filteredRoles = professionRolesData.filter(
    role => role.category !== 'management' && (selectedCategory === 'all' || role.category === selectedCategory)
  );

  function selectCategory(index: number) {
    const next = (index + categories.length) % categories.length;
    if (next !== activeIndex) setShowAllRoles(false);
    setSelectedCategory(categories[next].id);
    const row = strip.current;
    const button = row?.children[next];
    if (row && button) {
      const item = button.getBoundingClientRect();
      const bounds = row.getBoundingClientRect();
      if (item.left < bounds.left || item.right > bounds.right) {
        row.scrollBy({ left: item.left < bounds.left ? item.left - bounds.left : item.right - bounds.right });
      }
    }
  }

  const activeIndex = categories.findIndex(category => category.id === selectedCategory);

  return (
    <section
      id="professions"
      className="relative py-16 sm:py-20 lg:py-32 bg-white text-[#062985] overflow-hidden border-t-2 border-[#062985]/10"
    >
      <div className="max-w-[1440px] mx-auto px-3 min-[380px]:px-4 sm:px-6 lg:px-12 relative z-10">
        {/* Section Header */}
        <div className="flex flex-col items-start mb-10 sm:mb-12">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <StickerPill text="Каталог ролей" bg="#C4E538" textColor="#062985" rotate="-1deg" />
            <span className="font-hand text-base sm:text-lg text-[#062985] font-bold">
              / кем работать в молодёжке Дона
            </span>
          </div>

          <h2 className="font-display font-extrabold text-[length:clamp(1rem,5.7vw,3.5rem)] sm:text-[length:clamp(1.75rem,4.2vw,3.5rem)] tracking-tight leading-snug uppercase mb-5 text-[#062985]">
            Профессиональное{' '}
            <span className="inline-block px-2.5 sm:px-4 py-0.5 sm:py-1 -rotate-2 rounded-lg sm:rounded-xl border-2 border-[#062985] bg-[#C4E538] shadow-[3px_3px_0px_#062985]">
              поле
            </span>
          </h2>

          <p className="max-w-3xl font-body text-sm sm:text-base lg:text-lg text-[#062985]/75 leading-relaxed">
            Исследуй ключевые должности в сфере молодёжной политики Ростовской области.
            Выбери направление, чтобы узнать, чем занимаются специалисты и какие задачи они решают каждый день.
          </p>
        </div>

        <div className="role-filters mb-8 sm:mb-10" role="group" aria-label="Фильтр по направлению">
          <button type="button" className="filter-arrow" aria-label="Предыдущая категория" onClick={() => selectCategory(activeIndex - 1)}>
            <ChevronLeft size={20} />
          </button>
          <div className="role-strip" ref={strip}>
            {categories.map((cat, index) => (
              <button
                key={cat.id}
                type="button"
                aria-pressed={selectedCategory === cat.id}
                onClick={() => selectCategory(index)}
                className={`px-3.5 sm:px-4 py-2 rounded-full text-[11px] sm:text-xs font-bold uppercase tracking-wider text-balance transition-colors border-2 shrink-0 ${
                  selectedCategory === cat.id
                    ? 'bg-[#062985] text-white border-[#062985] shadow-[2px_2px_0px_#C4E538]'
                    : 'bg-[#F4F6FB] text-[#062985] border-transparent hover:border-[#062985]/30'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <button type="button" className="filter-arrow" aria-label="Следующая категория" onClick={() => selectCategory(activeIndex + 1)}>
            <ChevronRight size={20} />
          </button>
        </div>

        {/* Roles Grid */}
        <div
          id="profession-roles"
          className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6${selectedCategory === 'all' && !showAllRoles
            ? ' max-md:[&>*:nth-child(n+2)]:hidden md:max-lg:[&>*:nth-child(n+3)]:hidden lg:[&>*:nth-child(n+5)]:hidden'
            : ''}`}
        >
          {filteredRoles.map((role) => (
            <div
              key={role.id}
              onClick={() => setSelectedRole(role)}
              className="group bg-[#F4F6FB] p-6 rounded-3xl border-2 border-[#062985] shadow-[4px_4px_0px_#062985] hover:shadow-[2px_2px_0px_#062985] hover:translate-x-[2px] hover:translate-y-[2px] transition-all cursor-pointer flex flex-col justify-between"
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setSelectedRole(role);
                }
              }}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-[#062985] text-white">
                    {role.categoryLabel}
                  </span>
                  {role.level && (
                    <span className="text-[11px] font-condensed font-bold text-[#9B49DC]">
                      {role.level}
                    </span>
                  )}
                </div>

                <h3 className="font-display font-bold text-base sm:text-lg text-[#062985] leading-snug mb-2 group-hover:text-[#9B49DC] transition-colors">
                  {role.title}
                </h3>

                <p className="text-xs text-[#062985]/75 leading-relaxed line-clamp-3 mb-4">
                  {role.description}
                </p>
              </div>

              <div className="flex items-center justify-between text-xs font-bold text-[#062985] pt-2 border-t border-[#062985]/15">
                <span>Карточка роли</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          ))}
        </div>

        {selectedCategory === 'all' && (
          <div className="mt-8 flex justify-center">
            <button
              type="button"
              aria-expanded={showAllRoles}
              aria-controls="profession-roles"
              onClick={event => {
                const button = event.currentTarget;
                setShowAllRoles(!showAllRoles);
                if (showAllRoles) {
                  requestAnimationFrame(() => button.scrollIntoView({ block: 'nearest', behavior: 'instant' }));
                }
              }}
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border-2 border-[#062985] bg-[#F4F6FB] px-5 py-2.5 text-sm font-bold transition-colors hover:bg-[#C4E538]"
            >
              {showAllRoles ? 'Свернуть список' : 'Показать остальные роли'}
              {showAllRoles ? <ChevronUp size={18} aria-hidden="true" /> : <ChevronDown size={18} aria-hidden="true" />}
            </button>
          </div>
        )}
      </div>

      {/* Role Detailed Modal */}
      {selectedRole && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="relative w-full max-w-2xl bg-white rounded-2xl sm:rounded-3xl border-2 sm:border-3 border-[#062985] shadow-[4px_4px_0px_#062985] sm:shadow-[8px_8px_0px_#062985] p-4 min-[380px]:p-6 sm:p-10 max-h-[90vh] overflow-y-auto">
            <button
              type="button"
              onClick={() => setSelectedRole(null)}
              className="absolute top-4 right-4 sm:top-6 sm:right-6 p-2 rounded-full bg-[#062985] text-white hover:bg-[#C4E538] hover:text-[#062985] transition-colors"
              aria-label="Закрыть"
            >
              <X className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>

            <div className="flex flex-wrap items-center gap-2 mb-3 pr-10">
              <span className="px-2.5 sm:px-3 py-1 rounded-full text-[10px] sm:text-xs font-bold uppercase bg-[#062985] text-white">
                {selectedRole.categoryLabel}
              </span>
              {selectedRole.level && (
                <span className="font-hand text-[#9B49DC] font-bold text-sm sm:text-base">
                  / уровень: {selectedRole.level}
                </span>
              )}
            </div>

            <h3 className="font-display font-black text-xl min-[380px]:text-2xl sm:text-3xl text-[#062985] mb-2 leading-tight break-words pr-8">
              {selectedRole.title}
            </h3>

            <p className="text-sm text-[#062985]/80 leading-relaxed mb-6">
              {selectedRole.description}
            </p>

            <div className="mb-6">
              <h4 className="font-display font-bold text-xs uppercase text-[#062985] tracking-wider mb-2">
                Ежедневные рабочие задачи:
              </h4>
              <ul className="space-y-1.5">
                {selectedRole.dailyTasks.map((task, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-xs text-[#062985]/90">
                    <Check className="w-3.5 h-3.5 text-[#C4E538] shrink-0 mt-0.5" />
                    <span>{task}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex justify-end pt-4 border-t border-[#062985]/15">
              <button
                type="button"
                onClick={() => setSelectedRole(null)}
                className="bg-[#062985] text-white hover:bg-[#9B49DC] font-display font-bold text-xs uppercase px-6 py-3 rounded-full transition-colors"
              >
                Закрыть карточку
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
