"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Info, RotateCcw, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import type { AnimalProfile } from "@/types/animal";
import { cn } from "@/lib/cn";

interface QuizAnswers {
  housing: "apartment" | "house";
  activity: "low" | "medium" | "high";
  experience: "beginner" | "experienced";
  kidsOrPets: "yes" | "no";
  freeTime: "short" | "medium" | "long";
  budget: "low" | "medium" | "high";
  allergy: "yes" | "no";
}

interface ScoredMatch {
  animal: AnimalProfile;
  score: number;
  reasons: string[];
}

function scoreAnimals(
  animals: AnimalProfile[],
  answers: QuizAnswers
): ScoredMatch[] {
  return animals
    .filter((a) => a.status !== "adopted")
    .map((animal) => {
      let score = 50;
      const reasons: string[] = [];

      if (answers.housing === "apartment") {
        if (animal.apartmentFriendly) {
          score += 15;
          reasons.push("Mənzil şəraitinə rahat uyğunlaşır");
        } else {
          score -= 20;
        }
      } else {
        score += 10;
        if (animal.size === "large") {
          score += 8;
          reasons.push("Həyət evi üçün geniş hərəkət imkanı idealdır");
        }
      }

      if (animal.energyLevel === answers.activity) {
        score += 14;
        reasons.push("Aktivlik səviyyənizlə tam üst-üstə düşür");
      } else if (
        (answers.activity === "medium" && animal.energyLevel === "low") ||
        (answers.activity === "high" && animal.energyLevel === "medium")
      ) {
        score += 6;
      }

      if (answers.experience === "beginner" && animal.beginnerFriendly) {
        score += 10;
        reasons.push("İlk dəfə heyvan saxlayanlar üçün uyğundur");
      }

      if (answers.kidsOrPets === "yes") {
        if (
          animal.traits.includes("kids_friendly") ||
          animal.traits.includes("pets_friendly")
        ) {
          score += 10;
          reasons.push("Uşaqlar və ya digər heyvanlarla mehriban yola gedir");
        }
      }

      if (answers.freeTime === "short" && animal.traits.includes("alone_ok")) {
        score += 9;
        reasons.push("Gündəlik iş saatlarında tək qalmağa rahat dözür");
      }

      if (answers.budget === "low" && animal.monthlyBudgetLevel === "low") {
        score += 8;
        reasons.push("Aylıq qulluq xərcləri münasibdir");
      }

      if (answers.allergy === "yes") {
        if (animal.hypoallergenicFriendly) {
          score += 15;
          reasons.push("Allergiya həssaslığı üçün daha uyğun namizəddir");
        } else {
          score -= 10;
        }
      }

      const clamped = Math.min(98, Math.max(45, score));
      return {
        animal,
        score: clamped,
        reasons:
          reasons.length > 0
            ? reasons.slice(0, 3)
            : ["Sakit və qayğıkeş xarakteri ilə həyat tərzinizə uyğundur"],
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);
}

export function AiPetMatcher({ animals }: { animals: AnimalProfile[] }) {
  const [answers, setAnswers] = React.useState<QuizAnswers>({
    housing: "apartment",
    activity: "medium",
    experience: "beginner",
    kidsOrPets: "yes",
    freeTime: "medium",
    budget: "medium",
    allergy: "no",
  });
  const [showResults, setShowResults] = React.useState(false);

  const matches = React.useMemo(
    () => scoreAnimals(animals, answers),
    [animals, answers]
  );

  const optionBtn = (selected: boolean) =>
    cn(
      "min-h-[44px] rounded-2xl border px-4 py-2.5 text-sm font-semibold transition-all text-left cursor-pointer",
      selected
        ? "border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--primary)] shadow-xs"
        : "border-[var(--border)] bg-[var(--bg)] text-[var(--text)] hover:border-[var(--primary)]/40"
    );

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <header className="space-y-3">
        <div className="flex flex-wrap gap-2">
          <Badge status="demo">Demo rejimi: qaydaya əsaslanan tövsiyə</Badge>
          <Badge status="available">AI Pet Matching</Badge>
        </div>
        <h1 className="font-heading text-3xl font-bold text-[var(--text)] sm:text-4xl">
          Həyat tərzinizə ən uyğun dostu tapın
        </h1>
        <p className="max-w-2xl text-base text-[var(--text-muted)]">
          7 qısa sualı cavablandırın — qaydaya əsaslanan uyğunluq mühərrikimiz
          Azərbaycanın 14 iqtisadi rayonu üzrə ən uyğun 3 heyvanı sizin üçün seçsin.
        </p>
      </header>

      {/* Şəffaf xəbərdarlıq */}
      <div className="flex items-start gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 text-xs text-[var(--text-muted)]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--primary)]" aria-hidden="true" />
        <p>
          <strong>Şəffaflıq qeydi:</strong> Hazırda AI açarı tələb etməyən qaydaya
          əsaslanan tövsiyə rejimi işləyir. Verilən tövsiyələr yalnız ümumi uyğunluq
          məqsədi daşıyır və heç bir halda tibbi (baytar) və ya hüquqi məsləhət deyil.
        </p>
      </div>

      {/* Kviz */}
      <section className="rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8 shadow-[var(--shadow-soft)] space-y-6">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div>
            <p className="text-sm font-bold text-[var(--text)] mb-2.5">
              1. Yaşayış şəraitiniz necədir?
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setAnswers({ ...answers, housing: "apartment" })}
                className={optionBtn(answers.housing === "apartment")}
              >
                Mənzil
              </button>
              <button
                type="button"
                onClick={() => setAnswers({ ...answers, housing: "house" })}
                className={optionBtn(answers.housing === "house")}
              >
                Həyət evi
              </button>
            </div>
          </div>

          <div>
            <p className="text-sm font-bold text-[var(--text)] mb-2.5">
              2. Gündəlik aktivlik səviyyəniz?
            </p>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  ["low", "Sakit"],
                  ["medium", "Orta"],
                  ["high", "Aktiv"],
                ] as const
              ).map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setAnswers({ ...answers, activity: val })}
                  className={optionBtn(answers.activity === val)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-sm font-bold text-[var(--text)] mb-2.5">
              3. Heyvan saxlama təcrübəniz?
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setAnswers({ ...answers, experience: "beginner" })}
                className={optionBtn(answers.experience === "beginner")}
              >
                İlk dəfədir
              </button>
              <button
                type="button"
                onClick={() => setAnswers({ ...answers, experience: "experienced" })}
                className={optionBtn(answers.experience === "experienced")}
              >
                Təcrübəm var
              </button>
            </div>
          </div>

          <div>
            <p className="text-sm font-bold text-[var(--text)] mb-2.5">
              4. Evdə uşaq və ya başqa heyvan varmı?
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setAnswers({ ...answers, kidsOrPets: "yes" })}
                className={optionBtn(answers.kidsOrPets === "yes")}
              >
                Bəli
              </button>
              <button
                type="button"
                onClick={() => setAnswers({ ...answers, kidsOrPets: "no" })}
                className={optionBtn(answers.kidsOrPets === "no")}
              >
                Xeyr
              </button>
            </div>
          </div>

          <div>
            <p className="text-sm font-bold text-[var(--text)] mb-2.5">
              5. Gündəlik ayıra biləcəyiniz boş vaxt?
            </p>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  ["short", "1–2 saat"],
                  ["medium", "2–4 saat"],
                  ["long", "4+ saat"],
                ] as const
              ).map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setAnswers({ ...answers, freeTime: val })}
                  className={optionBtn(answers.freeTime === val)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-sm font-bold text-[var(--text)] mb-2.5">
              6. Aylıq qulluq büdcəniz?
            </p>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  ["low", "Qənaətli"],
                  ["medium", "Orta"],
                  ["high", "Geniş"],
                ] as const
              ).map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setAnswers({ ...answers, budget: val })}
                  className={optionBtn(answers.budget === val)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="md:col-span-2">
            <p className="text-sm font-bold text-[var(--text)] mb-2.5">
              7. Ailədə tük allergiyası varmı?
            </p>
            <div className="grid grid-cols-2 gap-2.5 max-w-md">
              <button
                type="button"
                onClick={() => setAnswers({ ...answers, allergy: "no" })}
                className={optionBtn(answers.allergy === "no")}
              >
                Xeyr
              </button>
              <button
                type="button"
                onClick={() => setAnswers({ ...answers, allergy: "yes" })}
                className={optionBtn(answers.allergy === "yes")}
              >
                Bəli (həssaslıq var)
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 pt-4 border-t border-[var(--border)]">
          <Button
            variant="primary"
            size="lg"
            onClick={() => setShowResults(true)}
            leftIcon={<Sparkles className="h-5 w-5" aria-hidden="true" />}
          >
            Uyğun dostları göstər
          </Button>
          {showResults && (
            <Button
              variant="ghost"
              size="lg"
              onClick={() => setShowResults(false)}
              leftIcon={<RotateCcw className="h-4 w-4" aria-hidden="true" />}
            >
              Gizlət
            </Button>
          )}
        </div>
      </section>

      {/* Nəticələr */}
      {showResults && (
        <section className="space-y-5">
          <h2 className="font-heading text-2xl font-bold text-[var(--text)] sm:text-3xl">
            Sizə ən uyğun 3 dostumuz
          </h2>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {matches.map(({ animal, score, reasons }) => (
              <article
                key={animal.id}
                className="flex flex-col overflow-hidden rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-soft)]"
              >
                <div className="relative aspect-[4/3] w-full bg-[var(--primary-soft)]/50">
                  <Image
                    src={animal.photoUrl}
                    alt={animal.photoAlt}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover"
                  />
                  <div className="absolute left-3 top-3 flex gap-1.5">
                    <Badge status="available">{score}% uyğun</Badge>
                    <Badge status="demo">DEMO</Badge>
                  </div>
                </div>
                <div className="flex flex-1 flex-col justify-between p-5 space-y-4">
                  <div>
                    <h3 className="font-heading text-xl font-bold text-[var(--text)]">
                      {animal.name}
                    </h3>
                    <p className="text-xs text-[var(--text-muted)]">
                      {animal.breed} • {animal.regionName}, {animal.districtName}
                    </p>
                    <p className="mt-3 text-xs font-bold text-[var(--primary)]">
                      Niyə sizə uyğundur?
                    </p>
                    <ul className="mt-1.5 space-y-1 text-xs text-[var(--text-muted)] list-disc pl-4">
                      {reasons.map((r) => (
                        <li key={r}>{r}</li>
                      ))}
                    </ul>
                  </div>
                  <Link
                    href={`/animals/${animal.slug}`}
                    className="inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-full bg-[var(--primary)] px-4 text-sm font-semibold text-white dark:text-[#121A16] hover:bg-[var(--primary-hover)] transition-colors"
                  >
                    <span>Profilə bax</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
