export const usernameRules =
  "Usá entre 3 y 24 caracteres. Podés combinar letras, tildes, ñ, ü, números, - y _ sin espacios.";

export function validateUsername(input: string) {
  const username = input.normalize("NFC");
  return /^[A-Za-zÁÉÍÓÚÑÜáéíóúñü0-9_-]{3,24}$/.test(username)
    ? username
    : null;
}
