import { Cloudinary } from "@cloudinary/url-gen";

const cloudName = process.env.REACT_APP_CLOUDINARY_CLOUD_NAME;
const cloudinary = cloudName
  ? new Cloudinary({ cloud: { cloudName } })
  : null;

export function getDrinkImageUrl(drink) {
  const publicId = drink["image-cloudinary"];

  if (publicId && cloudinary) {
    return cloudinary
      .image(publicId)
      .format("auto")
      .quality("auto")
      .toURL();
  }

  return drink.image || "";
}
