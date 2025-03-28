import { useState } from "react";

const PhoneNumberInput = ({ value, onChange }) => {
  const [error, setError] = useState("");

  // Regex for validating phone numbers with country codes
  const phoneRegex = /^\+\d{1,3}\s\d{6,14}$/; // E.g., +1 1234567890

  // Handle change
  const handlePhoneChange = (e) => {
    let input = e.target.value;

    // Allow only numbers, space, and "+"
    if (!/^[+\d\s]*$/.test(input)) return;

    // Update state
    onChange(input);

    // Validate phone number
    if (input && !phoneRegex.test(input)) {
      setError("Invalid format. Use +CountryCode PhoneNumber");
    } else {
      setError("");
    }
  };
  // console.log(value, "phone number value");
  return (
    <div>
      <label className="text-sm text-gray-500">
        Primary Contact Number (for recruiters)
      </label>
      <input
        type="text"
        value={value}
        onChange={handlePhoneChange}
        placeholder="+1 1234567890"
        className="w-full px-3 py-2 border rounded-md"
      />
      {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
    </div>
  );
};

export default PhoneNumberInput;
