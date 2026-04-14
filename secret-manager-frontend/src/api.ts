const BASE_URL = "http://localhost:3000"

export const storeSecretApi = async (key: string, value: string) => {

    const result = await fetch(`${BASE_URL}/secrets/${key}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ value }),
    });

    return result.json();
};

export const getSecretApi = async (key: string) => {
    const res = await fetch(`${BASE_URL}/secrets/${key}`);
    return res.json();

}
