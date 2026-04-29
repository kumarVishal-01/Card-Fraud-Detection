import { useState } from "react";
import "./App.css";

function App() {
  const [form, setForm] = useState({
    trans_date_trans_time: "",
    cc_num: "",
    merchant: "",
    category: "",
    amt: "",
    gender: "M",
    city: "",
    state: "",
    zip: "",
    lat: "",
    long: "",
    city_pop: "",
    job: "",
    dob: "",
    merch_lat: "",
    merch_long: "",
  });

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    setLoading(true);
    setResult(null);

    const payload = {
      trans_date_trans_time: new Date(form.trans_date_trans_time)
        .toISOString()
        .slice(0, 19)
        .replace("T", " "),

      cc_num: Number(form.cc_num),
      merchant: form.merchant,
      category: form.category,

      amt: Number(form.amt),
      gender: form.gender,
      city: form.city,
      state: form.state,

      zip: Number(form.zip),
      lat: Number(form.lat),
      long: Number(form.long),
      city_pop: Number(form.city_pop),

      job: form.job,
      dob: form.dob,

      unix_time: Math.floor(
        new Date(form.trans_date_trans_time).getTime() / 1000,
      ),

      merch_lat: Number(form.merch_lat),
      merch_long: Number(form.merch_long),
    };

    try {
      const apiUrl = process.env.REACT_APP_API_URL || "";
      const res = await fetch(`${apiUrl}/predict`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      setResult(data);
    } catch (err) {
      console.error(err);
    }

    setLoading(false);
  };

  return (
    <div className="container">
      <div className="card">
        <h1>💳 Fraud Detection</h1>

        <div className="grid">
          <input
            type="datetime-local"
            name="trans_date_trans_time"
            onChange={handleChange}
          />
          <input
            name="cc_num"
            placeholder="Card Number"
            onChange={handleChange}
          />
          <input
            name="merchant"
            placeholder="Merchant"
            onChange={handleChange}
          />
          <input
            name="category"
            placeholder="Category (e.g. shopping_net)"
            onChange={handleChange}
          />

          <input name="amt" placeholder="Amount" onChange={handleChange} />

          <select name="gender" onChange={handleChange}>
            <option value="M">Male</option>
            <option value="F">Female</option>
          </select>

          <input name="city" placeholder="City" onChange={handleChange} />
          <input name="state" placeholder="State" onChange={handleChange} />
          <input name="zip" placeholder="ZIP Code" onChange={handleChange} />

          <input name="lat" placeholder="Latitude" onChange={handleChange} />
          <input name="long" placeholder="Longitude" onChange={handleChange} />

          <input
            name="city_pop"
            placeholder="City Population"
            onChange={handleChange}
          />
          <input name="job" placeholder="Job" onChange={handleChange} />

          <input type="date" name="dob" onChange={handleChange} />

          <input
            name="merch_lat"
            placeholder="Merchant Latitude"
            onChange={handleChange}
          />
          <input
            name="merch_long"
            placeholder="Merchant Longitude"
            onChange={handleChange}
          />
        </div>

        <button onClick={handleSubmit}>
          {loading ? "Predicting..." : "Predict"}
        </button>

        {result && result.prediction && (
          <div className="result">
            <h2
              className={
                result.prediction.includes("Fraud") ? "fraud" : "legit"
              }
            >
              {result.prediction}
            </h2>
            <p>
              Probability:{" "}
              {result.fraud_probability
                ? result.fraud_probability.toFixed(4)
                : "N/A"}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
