export function queryStringFormatter(searchParamsObj: {
  [key: string]: string | string[] | undefined;
}): string {
  const queryArray = Object.entries(searchParamsObj).map(([key, value]) => {
    if (Array.isArray(value)) {
      return value
        .map((item) => `${key}=${encodeURIComponent(item)}`)
        .join("&");
    } else if (value !== undefined && value !== "") {
      return `${key}=${encodeURIComponent(value)}`;
    }
    return "";
  });

  return queryArray.filter((q) => q !== "").join("&");
}
