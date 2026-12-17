import React, { useState } from 'react';
import { careerStages } from '../data/careerRouteData';
import type { CareerStage } from '../types';
import {
  Check,
  ChevronRight,
  ArrowRight,
  Sparkles,
  Layers,
} from 'lucide-react';
import { StickerPill } from './decorations/DecorativeSVGs';

export const CareerRoute: React.FC = () => {
  const [selectedStageId, setSelectedStageId] = useState<string>(careerStages[0].id);

  const selectedStage =
    careerStages.find((s) => s.id === selectedStageId) || careerStages[0];

  const getColorClasses = (scheme: CareerStage['colorScheme'], isSelected: boolean) => {
    switch (scheme) {
      case 'lime':
        return isSelected
          ? 'bg-[#C4E538] text-[#062985] border-[#062985] ring-4 ring-[#C4E538]/50 shadow-[6px_6px_0px_#062985]'
          : 'bg-[#F4FCDC] text-[#062985] border-[#062985] hover:bg-[#C4E538] shadow-[3px_3px_0px_#062985]';
      case 'cyan':
        return isSelected
          ? 'bg-[#51C3DD] text-[#062985] border-[#062985] ring-4 ring-[#51C3DD]/50 shadow-[6px_6px_0px_#062985]'
          : 'bg-[#E7F8FC] text-[#062985] border-[#062985] hover:bg-[#51C3DD] shadow-[3px_3px_0px_#062985]';
      case 'purple':
        return isSelected
          ? 'bg-[#9B49DC] text-white border-[#062985] ring-4 ring-[#9B49DC]/50 shadow-[6px_6px_0px_#062985]'
          : 'bg-[#F6ECFC] text-[#062985] border-[#062985] hover:bg-[#9B49DC] hover:text-white shadow-[3px_3px_0px_#062985]';
      case 'navy':
      default:
        return isSelected
          ? 'bg-[#062985] text-white border-[#C4E538] ring-4 ring-[#062985]/50 shadow-[6px_6px_0px_#C4E538]'
          : 'bg-white text-[#062985] border-[#062985] hover:bg-[#062985] hover:text-white shadow-[3px_3px_0px_#062985]';
    }
  };

  return (
    <section
      id="route"
      className="relative py-16 sm:py-20 lg:py-32 bg-white text-[#062985] overflow-hidden border-t-2 border-[#062985]/10"
    >
      <div className="max-w-[1440px] mx-auto px-3 min-[380px]:px-4 sm:px-6 lg:px-12 relative z-10">
        {/* Section Header */}
        <div className="flex flex-col items-start mb-10 sm:mb-16">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <StickerPill text="Главная траектория" bg="#C4E538" textColor="#062985" rotate="-1deg" />
            <span className="font-hand text-base sm:text-lg text-[#9B49DC] font-bold">
              / путь в профессии шаг за шагом
            </span>
          </div>

          <h2 className="font-display font-extrabold text-2xl min-[380px]:text-3xl sm:text-5xl lg:text-6xl tracking-tight leading-tight uppercase mb-4 text-[#062985] break-words">
            Твой карьерный <br className="hidden sm:inline" />
            <span className="text-[#9B49DC] relative inline-block">
              маршрут
              <span className="absolute -bottom-1.5 sm:-bottom-2 left-0 right-0 h-1 sm:h-1.5 bg-[#C4E538] rounded-full" />
            </span>
          </h2>

          <p className="font-body text-sm sm:text-base lg:text-lg text-[#062985]/75 max-w-2xl leading-relaxed">
            Пошаговая логика роста в молодёжной сфере: от первых шагов в волонтёрском корпусе
            до управления инфраструктурой и формирования региональной повестки.
            Выбери этап, чтобы увидеть задачи, навыки и ресурсы для перехода.
          </p>
        </div>

        {/* Interactive Route Steps */}
        <div className="mb-8 sm:mb-12">
          <div className="grid grid-cols-4 gap-3 sm:grid-cols-6 sm:gap-4 lg:grid-cols-5 lg:gap-5">
            {careerStages.map((stage) => {
              const isSelected = stage.id === selectedStageId;
              const colorClasses = getColorClasses(stage.colorScheme, isSelected);

              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => setSelectedStageId(stage.id)}
                  className={`@container col-span-2 max-sm:last:col-start-2 sm:max-lg:nth-last-[2]:col-start-2 lg:col-span-1 min-w-0 text-left p-3 min-[380px]:p-4 sm:p-5 lg:px-4 xl:px-5 rounded-2xl border-2 sm:border-3 transition-all duration-200 cursor-pointer flex flex-col gap-2 sm:gap-3 relative ${colorClasses} ${
                    isSelected ? 'scale-[1.02] sm:scale-[1.03] z-20' : 'hover:-translate-y-1'
                  }`}
                  aria-pressed={isSelected}
                  aria-label={`Этап ${stage.stepNumber}: ${stage.title}`}
                >
                  {/* Step Number & Badge */}
                  <div>
                    <span className="block mb-1.5 sm:mb-2 font-condensed font-black text-xl min-[380px]:text-2xl sm:text-3xl tracking-tight">
                      {stage.stepNumber}
                    </span>
                    <span className="text-[10px] min-[380px]:text-[11px] font-bold uppercase tracking-wider px-1.5 sm:px-2 py-0.5 rounded-md bg-black/10 inline-block">
                      {stage.badge}
                    </span>
                  </div>

                  <h3 className="font-body font-extrabold text-[length:clamp(0.875rem,9.5cqi,1.25rem)] leading-tight break-words">
                    {stage.title}
                  </h3>
                </button>
              );
            })}
          </div>
        </div>

        {/* Detailed Expanded Dossier of Selected Stage */}
        <div className="relative bg-[#062985] text-white rounded-2xl sm:rounded-3xl border-2 sm:border-3 border-[#062985] p-4 min-[380px]:p-6 sm:p-10 lg:p-12 shadow-[4px_4px_0px_#C4E538] sm:shadow-[8px_8px_0px_#C4E538] transition-all">
          {/* Header of Dossier */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 sm:gap-6 pb-6 sm:pb-8 border-b border-white/20 mb-6 sm:mb-8">
            <div className="flex items-start sm:items-center gap-3 sm:gap-4">
              <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-xl sm:rounded-2xl bg-[#C4E538] text-[#062985] font-condensed font-black text-2xl sm:text-3xl flex items-center justify-center shrink-0 shadow-md">
                {selectedStage.stepNumber}
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className="px-2.5 sm:px-3 py-0.5 rounded-full text-[10px] sm:text-xs font-bold bg-[#9B49DC] text-white uppercase tracking-wider">
                    {selectedStage.qualification?.functionCode ? 'Код обобщённой трудовой функции ' + selectedStage.qualification.functionCode : selectedStage.badge}
                  </span>
                  {selectedStage.qualification ? (
                    <span className="text-xs sm:text-sm font-semibold text-[#C4E538]">
                      {selectedStage.qualification.level}-й уровень квалификации
                    </span>
                  ) : (
                    <span className="font-hand text-[#C4E538] font-bold text-sm sm:text-base">
                      / ступень карьеры
                    </span>
                  )}
                </div>
                <h3 className="font-display font-black text-xl sm:text-3xl lg:text-4xl text-white break-words">
                  {selectedStage.title}
                </h3>
                <p className="text-xs sm:text-sm lg:text-base text-[#51C3DD] font-medium mt-0.5">
                  {selectedStage.subtitle}
                </p>
              </div>
            </div>

            <div className="flex items-center w-full sm:w-auto">
              <a
                href="#professions"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#C4E538] hover:bg-[#D9FB5F] text-[#062985] font-display font-bold text-xs uppercase px-5 py-3 rounded-full border-2 border-[#062985] transition-all"
              >
                <span>Вакансии и роли этапа</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </div>

          <div data-route-details className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 lg:gap-12">
            {/* Description & Tasks */}
            <div className="flex flex-col gap-6">
              <div>
                <h4 className="font-display font-bold text-xs uppercase text-[#C4E538] tracking-widest mb-2 flex items-center gap-2">
                  <Sparkles className="w-4 h-4" />
                  Суть ступени
                </h4>
                <p className="text-sm sm:text-base text-white/90 leading-relaxed">
                  {selectedStage.description}
                </p>
                {selectedStage.fullDetails && (
                  <p className="text-xs text-white/70 mt-2 leading-relaxed">
                    {selectedStage.fullDetails}
                  </p>
                )}
              </div>

              <div>
                <h4 className="font-display font-bold text-xs uppercase text-[#51C3DD] tracking-widest mb-3 flex items-center gap-2">
                  <Layers className="w-4 h-4" />
                  Ключевые практические задачи
                </h4>
                <ul className="space-y-2.5">
                  {selectedStage.keyTasks.map((task, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-white/90">
                      <span className="w-5 h-5 rounded-md bg-[#51C3DD]/20 text-[#51C3DD] flex items-center justify-center shrink-0 mt-0.5 font-condensed font-bold text-xs">
                        {idx + 1}
                      </span>
                      <span>{task}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Requirements, competencies and development */}
            <div className="flex flex-col gap-6">
              {selectedStage.requirements && (
                <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
                  <h4 className="font-display font-bold text-xs uppercase text-[#51C3DD] tracking-wider mb-3">
                    Образование и требования
                  </h4>
                  <div className="space-y-2 text-sm leading-relaxed text-white/90">
                    {selectedStage.requirements.map(requirement => (
                      <p key={requirement}>{requirement}</p>
                    ))}
                  </div>
                </div>
              )}
              {selectedStage.qualificationProfiles && (
                <div>
                  <h4 className="font-display font-bold text-xs uppercase text-[#C4E538] tracking-widest mb-3">
                    Должности и трудовые функции
                  </h4>
                  <div className="space-y-3">
                    {selectedStage.qualificationProfiles.map(profile => (
                      <div key={profile.title} className="p-4 rounded-2xl bg-white/5 border border-white/10">
                        <h5 className="text-sm sm:text-base font-bold text-white">{profile.title}</h5>
                        <p className="mt-2 text-xs font-semibold text-[#51C3DD]">Обобщённая трудовая функция</p>
                        <p className="mt-1 text-sm leading-relaxed text-white/90">{profile.generalFunction}</p>
                        <p className="mt-3 mb-1.5 text-xs font-semibold text-[#51C3DD]">Коды трудовых функций</p>
                        <ul className="flex flex-wrap gap-2">
                          {profile.taskCodes.map(code => (
                            <li key={code} className="rounded-lg bg-white/10 px-2.5 py-1 text-xs font-semibold">{code}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {selectedStage.competencies && (
                <div>
                  <h4 className="font-display font-bold text-xs uppercase text-[#C4E538] tracking-widest mb-3 flex items-center gap-2">
                    <Check className="w-4 h-4 text-[#C4E538]" />
                    Необходимые компетенции
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedStage.competencies.map((comp, idx) => (
                      <span
                        key={idx}
                        className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-white border border-white/15 transition-colors"
                      >
                        {comp}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {selectedStage.nextTransitions && (
                <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
                  <span className="font-display font-bold text-xs text-[#51C3DD] uppercase tracking-wider block mb-1">
                    Следующий шаг развития:
                  </span>
                  <div className="space-y-1.5 mt-2">
                    {selectedStage.nextTransitions.map((next, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-xs text-white/90 font-medium">
                        <ChevronRight className="w-3.5 h-3.5 text-[#C4E538]" />
                        <span>{next}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
