import { useState } from "react";
import './App.css'
import { storeSecretApi, getSecretApi } from "./api";

function App() {
  const [key, setKey] = useState("");
  const [value, setValue] = useState("");
  const [result, setResult] = useState("");

  const storeSecret = async () => {
    try {
      const data = await storeSecretApi(key, value);
      setResult(data.message);
    }
    catch (err) {
      setResult("Error storing secret");

    }
  }
  const getSecret = async () => {
    try {
      const data = await getSecretApi(key);
      if (data.value) {
        setResult(data.value);
      }
      else {
        setResult("Error Fetch failed");
      }


    }
    catch (err) {

    }
  }


  return (
    <div className="container">
      <h1>Secret Manager </h1>
      <br />


      <input
        placeholder="Enter  Key"
        value={key}
        onChange={(e) => setKey(e.target.value)}
      />

      <input
        placeholder="Enter Value"
        value={value}
        onChange={(e) => setValue(e.target.value)}
      />

      <button onClick={storeSecret}> Store Key</button>
      <button onClick={getSecret}> Get Key </button>

      <p>{result}</p>

    </div>

  )
}

export default App
