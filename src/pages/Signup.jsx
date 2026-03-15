import { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";

export default function Signup() {

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [price, setPrice] = useState(0);


 const [form, setForm] = useState({
  phone: "",
  password: "",
  confirmPassword: "",

  first_name: "",
  last_name: "",
  id_number: "",
  date_of_birth: "",

  emergency_contact_name: "",
  emergency_contact_relation: "",
  emergency_contact_phone: "",

  membership_category: "non_tenant",
  duration: "monthly",

  q1: false,
  q2: false,
  q3: false,
  q4: false,
  q5: false,
  q6: false,
  q7: false,
  additional_notes: "",

  agree_terms: false,
  signed_name: "",
  payment_message: ""
});

 const handleChange = async (e) => {
  const { name, value, type, checked } = e.target;

  setForm({
    ...form,
    [name]: type === "checkbox" ? checked : value
  });
  
};

useEffect(() => {
  fetchPrice();
}, [form.membership_category, form.duration]);

const fetchPrice = async () => {

  const today = new Date().getDate();

  // Monthly prorated
  if (form.duration === "monthly" && form.membership_category !== "corporate") {

    const { data } = await supabase
      .from("prorated_rates")
      .select("price")
      .eq("category", form.membership_category)
      .eq("day_of_month", today)
      .single();

    if (data) setPrice(data.price);
  }

  // Other plans
  else {

    const { data } = await supabase
      .from("membership_plans")
      .select("price")
      .eq("category", form.membership_category)
      .eq("duration", form.duration)
      .single();

    if (data) setPrice(data.price);
  }

};

  const nextStep = () => {
    setStep(step + 1);
  };

  const prevStep = () => {
    setStep(step - 1);
  };

  const handleSignup = async () => {

    if (form.password !== form.confirmPassword) {
      alert("Passwords do not match");
      return;
    }

    setLoading(true);

    const email = `${form.phone}@savannah.app`;

    const { data, error } = await supabase.auth.signUp({
      email,
      password: form.password
    });

    if (error) {
      alert(error.message);
      setLoading(false);
      return;
    }

    const userId = data.user.id;

    const { error: profileError } = await supabase
      .from("profiles")
      .insert([
        {
          id: userId,
          first_name: form.first_name,
          last_name: form.last_name,
          phone: form.phone,
          id_number: form.id_number,
          date_of_birth: form.date_of_birth,
          emergency_contact_name: form.emergency_contact_name,
          emergency_contact_relation: form.emergency_contact_relation,
          emergency_contact_phone: form.emergency_contact_phone,
          membership_category: form.membership_category
        }
      ]);
      

    if (profileError) {
      alert("Error creating profile");
      setLoading(false);
      return;
    }

    await supabase.from("payments").insert([
{
  user_id: userId,
  amount: price,
  method: "mpesa",
  payment_reference: form.payment_message,
  approval_status: "pending"
}
]);

    alert("Signup successful. Await admin approval.");

  };

  return (

    <div className="min-h-screen bg-black flex items-center justify-center p-6">

      <div className="bg-white rounded-2xl p-8 w-full max-w-md space-y-6">

        <h1 className="text-2xl font-bold text-center">
          Savannah Fitness
        </h1>

        {/* STEP 1 */}
        {step === 1 && (
          <>
            <input
              name="phone"
              placeholder="Phone Number"
              onChange={handleChange}
              className="w-full border p-3 rounded-xl"
            />

            <input
              type="password"
              name="password"
              placeholder="Password"
              onChange={handleChange}
              className="w-full border p-3 rounded-xl"
            />

            <input
              type="password"
              name="confirmPassword"
              placeholder="Confirm Password"
              onChange={handleChange}
              className="w-full border p-3 rounded-xl"
            />

            <button
              onClick={nextStep}
              className="w-full bg-orange-500 text-white p-3 rounded-xl"
            >
              Next
            </button>
          </>
        )}

        {/* STEP 2 */}
        {step === 2 && (
          <>
            <input
              name="first_name"
              placeholder="First Name"
              onChange={handleChange}
              className="w-full border p-3 rounded-xl"
            />

            <input
              name="last_name"
              placeholder="Last Name"
              onChange={handleChange}
              className="w-full border p-3 rounded-xl"
            />

            <input
              name="id_number"
              placeholder="ID / Passport Number"
              onChange={handleChange}
              className="w-full border p-3 rounded-xl"
            />

            <input
              type="date"
              name="date_of_birth"
              onChange={handleChange}
              className="w-full border p-3 rounded-xl"
            />

            <div className="flex gap-3">

              <button
                onClick={prevStep}
                className="w-full bg-gray-300 p-3 rounded-xl"
              >
                Back
              </button>

              <button
                onClick={nextStep}
                className="w-full bg-orange-500 text-white p-3 rounded-xl"
              >
                Next
              </button>

            </div>
          </>
        )}

        {/* STEP 3 */}
        {step === 3 && (
          <>
            <input
              name="emergency_contact_name"
              placeholder="Emergency Contact Name"
              onChange={handleChange}
              className="w-full border p-3 rounded-xl"
            />

            <input
              name="emergency_contact_relation"
              placeholder="Relationship"
              onChange={handleChange}
              className="w-full border p-3 rounded-xl"
            />

            <input
              name="emergency_contact_phone"
              placeholder="Emergency Contact Phone"
              onChange={handleChange}
              className="w-full border p-3 rounded-xl"
            />

            <div className="flex gap-3">

              <button
                onClick={prevStep}
                className="w-full bg-gray-300 p-3 rounded-xl"
              >
                Back
              </button>

              <button
                onClick={nextStep}
                className="w-full bg-orange-500 text-white p-3 rounded-xl"
              >
                Next
              </button>

            </div>
          </>
        )}

        {/* STEP 4 */}
        {step === 4 && (
  <>
    <select
      name="membership_category"
      value={form.membership_category}
      onChange={handleChange}
      className="w-full border p-3 rounded-xl"
    >
      <option value="tenant">Tenant</option>
      <option value="non_tenant">Non Tenant</option>
      <option value="corporate">Corporate</option>
    </select>

    {/* Tenant fields */}
    {form.membership_category === "tenant" && (
      <>
        <input
          name="company"
          placeholder="Company"
          onChange={handleChange}
          className="w-full border p-3 rounded-xl"
        />

        <input
          name="wing"
          placeholder="Wing"
          onChange={handleChange}
          className="w-full border p-3 rounded-xl"
        />
      </>
    )}

    {/* Corporate company input */}
    {form.membership_category === "corporate" && (
      <input
        name="company"
        placeholder="Company Name"
        onChange={handleChange}
        className="w-full border p-3 rounded-xl"
      />
    )}

    {/* Duration */}
    <select
      name="duration"
      value={form.duration}
      onChange={handleChange}
      className="w-full border p-3 rounded-xl"
    >
      <option value="monthly">Monthly</option>

      {form.membership_category !== "corporate" && (
        <>
          <option value="quarterly">Quarterly</option>
          <option value="semi_annual">Semi Annual</option>
          <option value="annual">Annual</option>
        </>
      )}
    </select>

    <div className="flex gap-3">
      <button
        onClick={prevStep}
        className="w-full bg-gray-300 p-3 rounded-xl"
      >
        Back
      </button>

      <button
        onClick={nextStep}
        className="w-full bg-orange-500 text-white p-3 rounded-xl"
      >
        Next
      </button>
    </div>
  </>
)}

        {/* STEP 5 */}
        {step === 5 && (
  <>
    <p className="font-semibold text-lg">PAR-Q Health Questionnaire</p>

    <label className="flex gap-2">
      <input type="checkbox" name="q1" onChange={handleChange} />
      Heart condition diagnosed by a doctor?
    </label>

    <label className="flex gap-2">
      <input type="checkbox" name="q2" onChange={handleChange} />
      Chest pain during physical activity?
    </label>

    <label className="flex gap-2">
      <input type="checkbox" name="q3" onChange={handleChange} />
      Chest pain at rest in the past month?
    </label>

    <label className="flex gap-2">
      <input type="checkbox" name="q4" onChange={handleChange} />
      Dizziness or loss of consciousness?
    </label>

    <label className="flex gap-2">
      <input type="checkbox" name="q5" onChange={handleChange} />
      Bone or joint problems?
    </label>

    <label className="flex gap-2">
      <input type="checkbox" name="q6" onChange={handleChange} />
      Blood pressure or heart medication?
    </label>

    <label className="flex gap-2">
      <input type="checkbox" name="q7" onChange={handleChange} />
      Any other medical reason not to exercise?
    </label>

    <textarea
      name="additional_notes"
      placeholder="Additional health notes"
      onChange={handleChange}
      className="w-full border p-3 rounded-xl"
    />

    <div className="flex gap-3">

      <button
        onClick={prevStep}
        className="w-full bg-gray-300 p-3 rounded-xl"
      >
        Back
      </button>

      <button
        onClick={nextStep}
        className="w-full bg-orange-500 text-white p-3 rounded-xl"
      >
        Next
      </button>

    </div>
  </>
)}

        {/* STEP 6 */}
{step === 6 && (
  <>
    <h2 className="text-lg font-semibold">
      Membership Agreement
    </h2>

    <div className="text-sm text-gray-600 space-y-2 max-h-40 overflow-y-auto border p-3 rounded-xl">

      <p>
        I understand that participation in physical exercise may involve risk
        of injury. I voluntarily agree to participate in activities at
        Savannah Fitness Exchange.
      </p>

      <p>
        I acknowledge that Savannah Fitness Exchange, its staff, and trainers
        are not responsible for injuries sustained while using the facility.
      </p>

      <p>
        I agree to follow gym rules and respect gym equipment and staff.
      </p>

      <p>
        I understand that membership fees are non-refundable once paid.
      </p>

      <p>
        I confirm that the information provided in this form is true and
        accurate.
      </p>

    </div>

    <label className="flex items-center gap-2 mt-3">
      <input
        type="checkbox"
        name="agree_terms"
        onChange={handleChange}
      />
      I agree to the membership terms and conditions
    </label>

    <div className="flex gap-3 mt-4">

      <button
        onClick={prevStep}
        className="w-full bg-gray-300 p-3 rounded-xl"
      >
        Back
      </button>

      <button
        onClick={() => {
          if (!form.agree_terms) {
            alert("You must accept the agreement to continue");
            return;
          }
          nextStep();
        }}
        className="w-full bg-orange-500 text-white p-3 rounded-xl"
      >
        Next
      </button>

    </div>
  </>
)}

        {/* STEP 7 */}
      {step === 7 && (
  <>
    <h2 className="text-lg font-semibold">
      Digital Signature
    </h2>

    <input
      name="signed_name"
      placeholder="Type your full name as signature"
      onChange={handleChange}
      className="w-full border p-3 rounded-xl"
    />

    <div className="flex gap-3 mt-4">

      <button
        onClick={prevStep}
        className="w-full bg-gray-300 p-3 rounded-xl"
      >
        Back
      </button>

      <button
        onClick={() => {
          if (!form.signed_name) {
            alert("Please type your full name to sign");
            return;
          }
          nextStep();
        }}
        className="w-full bg-orange-500 text-white p-3 rounded-xl"
      >
        Next
      </button>

    </div>
  </>
)}  

        {/* STEP 8 */}
{step === 8 && (
  <>

    <h2 className="text-lg font-semibold">
      Payment Instructions
    </h2>

    <div className="bg-gray-100 p-4 rounded-xl space-y-2 text-sm">

      <p className="font-semibold">
        Savannah Fitness Exchange
      </p>

      <p>
        Paybill Number: <span className="font-bold">601162</span>
      </p>

      <p>
        Account Number: <span className="font-bold">
          Your Full Name
        </span>
      </p>

      <p>
        Membership Amount:
        <span className="font-bold text-orange-600 ml-2">
          KES {price.toLocaleString()}
        </span>
      </p>

    </div>

    <p className="text-sm text-gray-500">
      After sending payment, paste your M-Pesa confirmation message.
    </p>

    <textarea
      name="payment_message"
      placeholder="Paste M-Pesa message here"
      onChange={handleChange}
      className="w-full border p-3 rounded-xl"
    />

    <div className="flex gap-3 mt-4">

      <button
        onClick={prevStep}
        className="w-full bg-gray-300 p-3 rounded-xl"
      >
        Back
      </button>

      <button
        onClick={handleSignup}
        disabled={loading}
        className="w-full bg-orange-500 text-white p-3 rounded-xl"
      >
        {loading ? "Submitting..." : "Submit Signup"}
      </button>

    </div>

  </>
)}

      </div>
    </div>
  );
}