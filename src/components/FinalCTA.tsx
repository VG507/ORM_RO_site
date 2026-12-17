import { ArrowRight, Compass } from 'lucide-react';

export function FinalCTA() {
  return (
    <section id="finale" className="star-finale" aria-labelledby="finale-title">
      <div className="star-sky" aria-hidden="true" />
      <div className="star-stage">
        <div className="star-orbits" aria-hidden="true">
          <i /><i /><i />
        </div>
        <a
          className="star-destination star-fallback"
          href="#selector"
          aria-label="Подобрать направление по результатам теста"
        />
      </div>
      <div className="finale-copy">
        <h2 id="finale-title">Найди свою<br /><span>звёздочку</span></h2>
        <p>Твой путь в молодёжной сфере начинается здесь.</p>
        <div className="finale-links">
          <a href="#selector">
            <Compass size={21} /> Подобрать направление
          </a>
          <a href="#route">
            Пройти маршрут <ArrowRight size={20} />
          </a>
        </div>
      </div>
    </section>
  );
}
