const SAMPLES = [
  { file: "jollof_rice.jpg", name: "Jollof rice" },
  { file: "egusi_soup.jpg", name: "Egusi soup" },
  { file: "okra_soup.jpg", name: "Okra soup" },
  { file: "edikang_ikong.jpg", name: "Edikang Ikong" },
  { file: "akara.jpg", name: "Akara" },
  { file: "moi_moi.jpg", name: "Moi moi" },
];

export default function SampleStrip({ onPick, disabled }) {
  return (
    <section className="samples">
      <h2>No food in front of you? Try one of these.</h2>
      <div className="samples-row">
        {SAMPLES.map((sample) => (
          <button
            key={sample.file}
            className="sample"
            onClick={() => onPick(`/samples/${sample.file}`, sample.file)}
            disabled={disabled}
            title={`Recognise this ${sample.name.toLowerCase()} photo`}
          >
            <img src={`/samples/${sample.file}`} alt={sample.name} />
            <span>{sample.name}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
