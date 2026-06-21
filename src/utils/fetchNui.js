import axios from "axios";

/**
 * Chamada NUI via axios. O resource pode ser sobrescrito (ex.: "vrp" para o tema);
 * por padrão usa o resource pai do FiveM. Retorna os dados da resposta ou `null`.
 * @param {string} method
 * @param {object} [data]
 * @param {string} [resource]
 * @returns {Promise<any|null>}
 */
export default async function fetchNui(method, data, resource) {
  try {
    const name =
      resource ??
      (typeof GetParentResourceName === "function"
        ? GetParentResourceName()
        : "nui-fallback");
    const response = await axios.post(`https://${name}/${method}`, data ?? {});
    return response.data;
  } catch (error) {
    console.error(`[NUI] Erro ao chamar ${method}:`, error);
    return null;
  }
}
