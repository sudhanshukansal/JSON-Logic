import ImageKit from "imagekit";

// export const imagekit = new ImageKit({
//   publicKey: "public_D1uHZjZV9lpye0IfggASM/O/2pM=",
//   privateKey: "private_60V2UXZjJSFJ/R/0LKakz1agoBA=",
//   urlEndpoint: "https://ik.imagekit.io/u5yckwxnk/",
// });

export const imagekit = new ImageKit({
  publicKey: import.meta.env.VITE_IMAGEKIT_PUBLIC_KEY,
  privateKey: import.meta.env.VITE_IMAGEKIT_PRIVATE_KEY,
  urlEndpoint: import.meta.env.VITE_IMAGEKIT_URL_ENDPOINT,
});
