const getResizedImageUrl = (originalUrl, suffix = "_1500x1125") => {
  // Split the URL into two parts: base URL and query string
  const [baseUrl, queryString] = originalUrl.split("?");

  // Find the file name in the base URL
  const urlParts = baseUrl.split("/");
  const fileName = urlParts.pop(); // Extract the last part of the URL (the file name)

  // Append the suffix to the file name
  const resizedFileName = `${fileName}${suffix}`;

  // Reconstruct the full URL with the resized file name
  urlParts.push(resizedFileName);
  const resizedUrl = `${urlParts.join("/")}${
    queryString ? "?" + queryString : ""
  }`;

  return resizedUrl;
};

export { getResizedImageUrl };
