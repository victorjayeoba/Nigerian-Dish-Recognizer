const percent = (value) => `${Math.round(value * 100)}%`;

export default function ResultCard({ result }) {
  const [best, ...runnersUp] = result.top3;

  return (
    <section className="result" key={best.id}>
      {result.certain ? (
        <p className="result-lead">This looks like</p>
      ) : (
        <p className="result-lead unsure">Hard to tell. The closest match is</p>
      )}

      <h2 className="result-dish">{result.dish}</h2>

      <div className="meter" role="img" aria-label={`${percent(best.confidence)} confident`}>
        <span style={{ width: percent(best.confidence) }} />
      </div>
      <p className="result-meta">
        {percent(best.confidence)} confident · answered in {result.ms} ms
      </p>

      <ul className="runners">
        {runnersUp.map((guess) => (
          <li key={guess.id}>
            <span>{guess.name}</span>
            <span className="runner-value">{percent(guess.confidence)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
