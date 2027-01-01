import { useState } from "react";
import axios from "axios"
import { BASEURL } from "../../config";

function CustomerRegister() {
    let [user, setUser] = useState({
        fullName : "",
        phone : "",
        email : "",
        password : "",
        confirmPassword : ""
    });

    const changed = (event) => {
        let {name, value} = event.target;
        setUser ({ ...user, [name] : value});
    }

    const sendData = async (event) => {
        event.preventDefault();

        try {
            const res =await axios.post(
                `${BASEURL}/api/auth/register/customer`,user
            );
            console.log(res.data);
        } 
        catch(error){
            console.log(error.response?.data || error.message);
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
                <button type="submit">Register</button>
            </form>
        </>
    )
}

export default CustomerRegister;