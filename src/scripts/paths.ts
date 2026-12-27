/** Address of a file in public/, including the site's base path ("/nattha-portfolio"). */
export const withBase = (file: string) => `${import.meta.env.BASE_URL.replace(/\/$/, "")}/${file}`;
