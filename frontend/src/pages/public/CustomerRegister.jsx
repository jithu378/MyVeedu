import { useState } from "react";
import axios from "axios"
import { BASEURL } from "../../config";
import { useNavigate } from "react-router-dom";

function CustomerRegister() {
    let navigate = useNavigate();
    let [user, setUser] = useState({
        fullName : "",
        phone : "",
        email : "",
        password : "",
        confirmPassword : ""
    });

    let [error, setError] = useState("");

    const changed = (event) => {
        let {name, value} = event.target;
        setUser ({ ...user, [name] : value});
    }

    const sendData = async (event) => {
        event.preventDefault();
        setError("");

        try {
            const res =await axios.post(
                `${BASEURL}/api/auth/register/customer`,user
            );
            console.log(res.data);
            navigate("/login");
        } 
        catch(error){
            console.log(error.response?.data || error.message);
            setError(error.response?.data?.message || error.message);
        }
    }


    return (
        <>
            <form onSubmit={sendData}>
                <input type="text" name="fullName" placeholder="Enter your Fullname" required onChange={changed} />
                <input type="tel" name="phone" placeholder="Enter your phone number" required onChange={changed} />
                <input type="email" name="email" placeholder="Enter your email" required onChange={changed} />
                <input type="password" name="password" placeholder="Enter your Password" required onChange={changed} />
                <input type="password" name="confirmPassword" placeholder="Confirm your password" required onChange={changed} />
                {error && <p>{error}</p>}
                <button type="submit">Register</button>
            </form>
        </>
    )
}

export default CustomerRegister;