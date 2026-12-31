import { useContext, useEffect, useState } from "react";
import axios from "../../../../axios";
import useAuth from "../../../../hooks/useAuth";
import OptionsContext from "../../../../context/optionsContext";
import LoadingIcon from "../../../../UI/LoadingIcon/LoadingIcon";
import refreshAxios from "axios";

export default function Settings() {
  const [auth, setAuth] = useAuth();
  const { showPrices, setShowPrices } = useContext(OptionsContext);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    axios
      .get("/options/showPrices.json")
      .then((response) => {
        if (typeof response.data === "boolean") {
          setShowPrices(response.data);
        }
      })
      .catch((ex) => setError(ex.message))
      .finally(() => setLoading(false));
  }, [setShowPrices]);

  const changeVisibility = async (enabled) => {
    setSaving(true);
    setError("");

    const saveOption = async (token) => {
      await axios.patch(
        "/options.json",
        { showPrices: enabled },
        { params: { auth: token } }
      );
      setShowPrices(enabled);
    };

    try {
      await saveOption(auth?.token);
    } catch (ex) {
      if ((ex.response?.status === 400 || ex.response?.status === 401) &&
          auth?.refreshToken) {
        try {
          const refreshResponse = await refreshAxios.post(
            "https://securetoken.googleapis.com/v1/token",
            {
              grant_type: "refresh_token",
              refresh_token: auth.refreshToken,
            },
            { params: { key: process.env.REACT_APP_AUTH_KEY } }
          );
          const newToken = refreshResponse.data.id_token;
          setAuth({
            ...auth,
            token: newToken,
            refreshToken: refreshResponse.data.refresh_token,
          });
          await saveOption(newToken);
          return;
        } catch (refreshError) {
          setError("Sesja wygasła. Zaloguj się ponownie.");
          return;
        }
      }

      const serverError =
        ex.response?.data?.error ||
        ex.response?.data ||
        ex.message;
      setError(typeof serverError === "string"
        ? serverError
        : "Nie udało się zapisać ustawienia.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingIcon />;
  }

  return (
    <div className="card col-12 col-md-8 col-lg-6" style={{ margin: "auto" }}>
      <div className="card-body">
        <h5 className="mb-3">Widoczność cen</h5>
        {error && <div className="alert alert-danger">{error}</div>}

        <div className="custom-control custom-switch">
          <input
            type="checkbox"
            className="custom-control-input"
            id="show-prices"
            checked={showPrices}
            disabled={saving}
            onChange={(event) => changeVisibility(event.target.checked)}
          />
          <label className="custom-control-label" htmlFor="show-prices">
            Wyświetlaj ceny drinków na stronie
          </label>
        </div>
      </div>
    </div>
  );
}
