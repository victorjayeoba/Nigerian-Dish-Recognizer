import { useEffect, useRef, useState } from "react";
import PhotoStage from "./components/PhotoStage.jsx";
import SampleStrip from "./components/SampleStrip.jsx";
import ResultCard from "./components/ResultCard.jsx";
import DishDetail from "./components/DishDetail.jsx";
import { fileFromUrl, listDishDetails, listDishes, recogniseDish } from "./api.js";

export default function App() {
  const [dishes, setDishes] = useState([]);
  const [details, setDetails] = useState({});
  const [photo, setPhoto] = useState(null);
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const chooseInput = useRef(null);
  const cameraInput = useRef(null);

  useEffect(() => {
    listDishes()
      .then(setDishes)
      .catch(() => setError("Cannot reach the server. Start the backend, then reload this page."));
    listDishDetails().then(setDetails).catch(() => {});
  }, []);

  async function run(file, previewUrl) {
    setPhoto(previewUrl);
    setResult(null);
    setError(null);
    setBusy(true);
    try {
      setResult(await recogniseDish(file));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  function onPickFile(event) {
    const file = event.target.files[0];
    event.target.value = "";                    // so the same photo can be picked twice
    if (file) run(file, URL.createObjectURL(file));
  }

  async function onPickSample(url, name) {
    run(await fileFromUrl(url, name), url);
  }

  return (
    <div className="page">
      <header className="masthead">
        <h1 className="wordmark">What&rsquo;s on this plate?</h1>
        <p className="tagline">Photograph a Nigerian dish and it will be named.</p>
      </header>

      <main>
        <PhotoStage photo={photo} busy={busy} />

        <div className="actions">
          <button className="primary" onClick={() => cameraInput.current.click()} disabled={busy}>
            Take a photo
          </button>
          <button className="secondary" onClick={() => chooseInput.current.click()} disabled={busy}>
            Upload a photo
          </button>
          <input ref={chooseInput} type="file" accept="image/*" hidden onChange={onPickFile} />
          <input ref={cameraInput} type="file" accept="image/*" capture="environment" hidden onChange={onPickFile} />
        </div>

        {error && <p className="error">{error}</p>}
        {result && <ResultCard result={result} />}
        {result && result.certain && <DishDetail dish={details[result.id]} />}

        <SampleStrip onPick={onPickSample} disabled={busy} />
      </main>

      <footer>
        {dishes.length > 0 && (
          <p className="knows">
            Trained on nine dishes: {dishes.map((dish) => dish.name).join(", ")}.
          </p>
        )}
        <p className="credit">Final-year project · image recognition for Nigerian meals</p>
      </footer>
    </div>
  );
}
