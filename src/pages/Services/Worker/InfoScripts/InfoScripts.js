import { useState } from "react";
import ModalNotification from "../../../../components/ModalNotification/ModalNotification";
import LoadingButton from "../../../../UI/LoadingButton/LoadingButton";
import { objectToArrayWithId } from "../../../../helpers/objects";
import axios from "../../../../axios";
import useAuth from "../../../../hooks/useAuth";

const normalizeIngredientName = (name) =>
  typeof name === "string" ? name.trim().toLocaleLowerCase("pl-PL") : "";

export default function InfoScripts() {
  const [auth] = useAuth();
  const [showModal, setShowModal] = useState(false);
  const [ingredientType, setIngredientType] = useState("");
  const [ingredientRows, setIngredientRows] = useState([]);
  const [savingIngredient, setSavingIngredient] = useState("");
  const [saveError, setSaveError] = useState("");
  const [buttons, setButtons] = useState({ alcohols: false, fillers: false, accessories: false });
  const styleTable = {
    padding: "0.2rem",
    fontSize: "1rem",
    textAlign: "center",
    verticalAlign: "middle",
  };

  const showIngredients = async (ingredient) => {
    setButtons((prevState) => ({
      ...prevState,
      [ingredient]: true,
    }));
    try {
      const res = await axios.get("/cocktails.json");
      const newData = objectToArrayWithId(res.data).filter(
        (cocktail) => String(cocktail.status) === "1"
      );
      const ingredientCounts = new Map();
      newData.forEach((cocktail) => {
        if (Array.isArray(cocktail[ingredient])) {
          cocktail[ingredient].forEach((item) => {
            const name = item && item.name;
            const key = normalizeIngredientName(name);
            if (!key) {
              return;
            }
            const existing = ingredientCounts.get(key);
            ingredientCounts.set(key, {
              name: existing ? existing.name : name.trim(),
              count: (existing ? existing.count : 0) + 1,
            });
          });
        }
      });

      setIngredientRows(
        Array.from(ingredientCounts.values()).sort((a, b) => b.count - a.count)
      );
      setIngredientType(ingredient);
      setSaveError("");
      setShowModal(true);
    } catch (ex) {
      alert(ex.response?.data?.error || ex.message);
    } finally {
      setButtons((prevState) => ({
        ...prevState,
        [ingredient]: false,
      }));
    }
  };

  const toggleIngredientVisibility = async (name) => {
    if (!auth || !auth.token) {
      setSaveError("Zaloguj się ponownie, aby zmienić widoczność menu.");
      return;
    }

    const key = normalizeIngredientName(name);
    setSavingIngredient(key);
    setSaveError("");
    try {
      const response = await axios.get("/cocktails.json");
      const matchingDrinks = objectToArrayWithId(response.data || {}).filter(
        (cocktail) =>
          String(cocktail.status) === "1" &&
          Array.isArray(cocktail[ingredientType]) &&
          cocktail[ingredientType].some(
            (item) => normalizeIngredientName(item && item.name) === key
          )
      );

      for (const cocktail of matchingDrinks) {
        await axios.patch(
          `/cocktails/${cocktail.id}.json`,
          { status: "0" },
          { params: { auth: auth.token } }
        );
      }

      await showIngredients(ingredientType);
    } catch (ex) {
      const errorMessage = ex.response?.data?.error || ex.message;
      setSaveError(errorMessage);
      await showIngredients(ingredientType);
      setSaveError(errorMessage);
    } finally {
      setSavingIngredient("");
    }
  };

  const ingredientLabel = {
    alcohols: "alkoholi",
    fillers: "fillerów",
    accessories: "dodatków",
  }[ingredientType];

  const modalMessage = (
    <>
      {saveError && (
        <div className="alert alert-danger" role="alert">
          {saveError}
        </div>
      )}
      {ingredientRows.length ? (
        <div className="table-responsive">
          <table className="table table-bordered table-sm mb-0">
            <thead>
              <tr>
                <th>Składnik</th>
                <th className="text-center">Wystąpienia</th>
                <th className="text-center">Menu</th>
              </tr>
            </thead>
            <tbody>
              {ingredientRows.map(({ name, count }) => {
                const key = normalizeIngredientName(name);

                return (
                  <tr key={key}>
                    <td>{name}</td>
                    <td className="text-center">{count}</td>
                    <td className="text-center">
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger"
                        disabled={Boolean(savingIngredient)}
                        onClick={() => toggleIngredientVisibility(name)}
                      >
                        {savingIngredient === key
                          ? "Zapisuję..."
                          : "Ukryj z menu"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="mb-0">Nie znaleziono użytych składników.</p>
      )}
    </>
  );

  return (
    <div style={{ fontSize: "0.8rem" }}>
      <table className="table table-bordered">
        <thead>
          <tr style={{ textAlign: "center" }}>
            <th>Narzędzie</th>
            <th>Opcje</th>
          </tr>
        </thead>
        <tbody>
          <tr style={styleTable}>
            <td style={styleTable}>Wylicz używane alkohole</td>
            <td style={styleTable}>
              <LoadingButton
                loading={buttons.alcohols}
                onClick={() => showIngredients("alcohols")}
              >
                Pokaż
              </LoadingButton>
            </td>
          </tr>
          <tr style={styleTable}>
            <td style={styleTable}>Wylicz używane fillery</td>
            <td style={styleTable}>
              <LoadingButton
                loading={buttons.fillers}
                onClick={() => showIngredients("fillers")}
              >
                Pokaż
              </LoadingButton>
            </td>
          </tr>
          <tr style={styleTable}>
            <td style={styleTable}>Wylicz używane dodatki</td>
            <td style={styleTable}>
              <LoadingButton
                loading={buttons.accessories}
                onClick={() => showIngredients("accessories")}
              >
                Pokaż
              </LoadingButton>
            </td>
          </tr>
        </tbody>
      </table>
      <ModalNotification
        showNotification={showModal}
        onClose={() => setShowModal(false)}
        message={modalMessage}
        tittle={`Użyte składniki: ${ingredientLabel || ""}`}
        closeButtonColor="primary"
        closeButtonMessage="Zamknij"
        tittleColor="primary"
      />
    </div>
  );
}
