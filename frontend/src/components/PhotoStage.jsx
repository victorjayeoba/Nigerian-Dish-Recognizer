export default function PhotoStage({ photo, busy }) {
  return (
    <figure className="stage">
      <div className={photo ? "stage-rim" : "stage-rim is-empty"}>
        {photo ? (
          <img src={photo} alt="The dish you chose" />
        ) : (
          <p className="stage-empty">Your photo appears here</p>
        )}
        {busy && <p className="stage-busy">Looking at the food…</p>}
      </div>
    </figure>
  );
}
