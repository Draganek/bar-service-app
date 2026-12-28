import { useEffect, useState } from "react";
import useAuth from "../../../../../hooks/useAuth";
import Input from "../../../../../components/Input/Input";
import { validate } from "../../../../../helpers/validations";
import { getDrinkImageUrl } from "../../../../../helpers/cloudinary";
import LoadingButton from "../../../../../UI/LoadingButton/LoadingButton";

const DrinkForm = (props) => {
  const [auth] = useAuth();
  const [form, setForm] = useState({
    name: {
      value: "",
      error: "",
      showError: "",
      rules: ["required", { rule: "min", length: 4 }],
    },
    description: {
      value: "",
      error: "",
      showError: "",
      rules: ["required", { rule: "min", length: 10 }],
    },
    type: {
      value: "shot",
      error: "",
      showError: "",
      rules: ["required"],
    },
    alcohols: {
      value: [],
      error: "",
      showError: "",
      rules: ["required"],
    },
    fillers: {
      value: [],
      error: "",
      showError: "",
      rules: ["required"],
    },
    accessories: {
      value: [],
      error: "",
      showError: "",
      rules: ["required"],
    },
    image: {
      value: "",
      error: "",
      showError: "",
      rules: ["required"],
    },
    imageFile: {
      value: "",
      error: "",
      showError: "",
      rules: [],
    },
    "image-cloudinary": {
      value: "",
      error: "",
      showError: "",
      rules: [],
    },
    glass: {
      value: "low",
      error: "",
      showError: "",
      rules: ["required"],
    },
    method: {
      value: "shake",
      error: "",
      showError: "",
      rules: ["required"],
    },
    status: {
      value: "1",
      error: "",
      showError: "",
      rules: ["required"],
    },
    price: {
      value: 0,
      error: "",
      showError: "",
      rules: ["required"],
    },
  });
  const [imageUploadError, setImageUploadError] = useState("");
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setImageUploadError("");

    const imageFile = form.imageFile.value;
    let imageCloudinary = form["image-cloudinary"].value;

    if (typeof File !== "undefined" && imageFile instanceof File) {
      if (!imageFile.type.startsWith("image/")) {
        setImageUploadError("Wybrany plik nie jest zdjęciem.");
        return;
      }

      const cloudName = process.env.REACT_APP_CLOUDINARY_CLOUD_NAME;
      const uploadPreset = process.env.REACT_APP_CLOUDINARY_UPLOAD_PRESET;

      if (!cloudName || !uploadPreset) {
        setImageUploadError(
          "Brakuje konfiguracji Cloudinary. Uzupełnij zmienne REACT_APP_CLOUDINARY_*."
        );
        return;
      }

      setIsUploadingImage(true);
      try {
        const formData = new FormData();
        formData.append("file", imageFile);
        formData.append("upload_preset", uploadPreset);

        const response = await fetch(
          `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`,
          {
            method: "POST",
            body: formData,
          }
        );
        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.error?.message || "Cloudinary odrzuciło wysyłanie zdjęcia."
          );
        }

        if (!result.public_id) {
          throw new Error("Cloudinary nie zwróciło identyfikatora zdjęcia.");
        }

        imageCloudinary = result.public_id;
      } catch (uploadError) {
        setImageUploadError(
          uploadError.message || "Nie udało się wysłać zdjęcia."
        );
        return;
      } finally {
        setIsUploadingImage(false);
      }
    }

    await props.onSubmit({
      name: form.name.value,
      type: form.type.value,
      image: form.image.value,
      "image-cloudinary": imageCloudinary,
      description: form.description.value,
      alcohols: form.alcohols.value,
      fillers: form.fillers.value,
      accessories: form.accessories.value,
      glass: form.glass.value,
      method: form.method.value,
      status: form.status.value,
      price: form.price.value,
      user_id: auth.userId,
    });
  };

  const changeHandler = (value, fieldName) => {
    const error = validate(form[fieldName].rules, value);
    setForm({
      ...form,
      [fieldName]: {
        ...form[fieldName],
        value,
        showError: true,
        error: error,
      },
    });

    if (fieldName === "imageFile") {
      setImageUploadError("");
    }
  };

  useEffect(() => {
    if (!props.drink) {
      return;
    }

    const newForm = { ...form };
    for (const key in props.drink) {
      if (newForm[key]) {
        newForm[key].value = props.drink[key];
      }
    }
    setForm(newForm);
  }, [props.drink]);

  const handleInputChange = (fieldName, index, e) => {
    const { name, value } = e.target;
    const updatedAlcoholData = [...form[fieldName].value];
    updatedAlcoholData[index][name] = value;
    setForm({
      ...form,
      fieldName: {
        ...form[fieldName],
        value: updatedAlcoholData,
        showError: true,
        error: "",
      },
    });
  };

  const handleAddField = (fieldName) => {
    setForm((prevForm) => {
      const updatedValue = [...prevForm[fieldName].value, { name: "", ml: 0 }];
      return {
        ...prevForm,
        [fieldName]: {
          ...prevForm[fieldName],
          value: updatedValue,
        },
      };
    });
  };

  const handleRemoveInput = (fieldName, index) => {
    const updatedAlcoholData = [...form[fieldName].value];
    updatedAlcoholData.splice(index, 1);
    setForm({
      ...form,
      [fieldName]: {
        ...form[fieldName],
        value: updatedAlcoholData,
      },
    });
  };

  const savedImagePreview = getDrinkImageUrl({
    image: form.image.value,
    "image-cloudinary": form["image-cloudinary"].value,
  });

  return (
    <form onSubmit={submit} style={{fontSize: "0.8rem"}}>
      <Input
        label="Nazwa"
        value={form.name.value}
        onChange={(value) => changeHandler(value, "name")}
        error={form.name.error}
        showError={form.name.showError}
      />

      <Input
        label="Rodzaj drinka"
        type="select"
        value={form.type.value}
        onChange={(value) => changeHandler(value, "type")}
        options={[
          { value: "shot", label: "Shot" },
          { value: "short", label: "Short" },
          { value: "long", label: "Long" },
          { value: "premium", label: "Premium" },
        ]}
        error={form.type.error}
        showError={form.type.showError}
      />

      <Input
        label="Zdjęcie"
        type="file"
        value={form.imageFile.value}
        previewUrl={savedImagePreview}
        accept="image/*"
        disabled={isUploadingImage || props.loading}
        onChange={(value) => changeHandler(value, "imageFile")}
        error={form.imageFile.error}
        showError={form.imageFile.showError}
      />
      {imageUploadError && (
        <div className="alert alert-danger" role="alert">
          {imageUploadError}
        </div>
      )}

      <Input
        label="Opis"
        type="textarea"
        value={form.description.value}
        onChange={(value) => changeHandler(value, "description")}
        error={form.description.error}
        showError={form.description.showError}
      />

      <Input
        label="Alkohole"
        button="Dodaj Alkohol"
        type="doubleObject"
        field="alcohols"
        ilosc="Mililitry"
        form={form.alcohols}
        handleInputChange={handleInputChange}
        handleAddAlcohol={handleAddField}
        handleRemoveAlcohol={handleRemoveInput}
        error={form.alcohols.error}
        showError={form.alcohols.showError}
      />

      <Input
        label="Napoje"
        button="Dodaj Napój"
        type="doubleObject"
        field="fillers"
        ilosc="Mililitry"
        form={form.fillers}
        handleInputChange={handleInputChange}
        handleAddAlcohol={handleAddField}
        handleRemoveAlcohol={handleRemoveInput}
        error={form.fillers.error}
        showError={form.fillers.showError}
      />

      <Input
        label="Dodatki"
        button="Dodaj Dodatek"
        type="doubleObject"
        field="accessories"
        ilosc="Ilość"
        form={form.accessories}
        handleInputChange={handleInputChange}
        handleAddAlcohol={handleAddField}
        handleRemoveAlcohol={handleRemoveInput}
        error={form.accessories.error}
        showError={form.accessories.showError}
      />

      <Input
        label="Szkło"
        type="radio"
        name="glass"
        value={form.glass.value}
        onChange={(value) => changeHandler(value, "glass")}
        options={[
          { value: "low", label: "Niskie" },
          { value: "high", label: "Wysokie" },
          { value: "wine", label: "Kieliszek" },
        ]}
        error={form.glass.error}
        showError={form.glass.showError}
      />

      <Input
        label="Podanie"
        type="radio"
        name="method"
        value={form.method.value}
        onChange={(value) => changeHandler(value, "method")}
        options={[
          { value: "shake", label: "Wstrząsnięte" },
          { value: "mix", label: "Zmieszane" },
        ]}
        error={form.method.error}
        showError={form.method.showError}
      />

      <Input
        label="Status"
        type="radio"
        name="status"
        value={form.status.value}
        onChange={(value) => changeHandler(value, "status")}
        options={[
          { value: "1", label: "Dostępny" },
          { value: "0", label: "Niedostępny" },
        ]}
        error={form.status.error}
        showError={form.status.showError}
      />

      <Input
        label="Cena"
        type="number"
        value={form.price.value}
        onChange={(value) => changeHandler(value, "price")}
        error={form.price.error}
        showError={form.price.showError}
      />

      <div className="text-right">
        <LoadingButton
          loading={props.loading || isUploadingImage}
          className="btn-success"
        >
          {props.buttonText}
        </LoadingButton>
      </div>
    </form>
  );
};

export default DrinkForm;
