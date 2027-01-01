import { useState } from "react"
import axios from "axios"
import { BASEURL } from "../../config"
import { useNavigate } from "react-router-dom"

function Login(){

    const navigate = useNavigate();

    let [user, setUser] = useState({
        loginId : "",
        password : "",
        rememberMe : false
    })

    const changed = (event) => {
        let {name, value} = event.target;

        if(name === "rememberMe"){
            value = event.target.checked;
        }
        setUser({ ...user, [name] : value });
    };

    const sendData = async (event) => {
        event.preventDefault();
        console.log(user);

        try {
            const res = await axios.post(
                `${BASEURL}/api/auth/login`,
                user,
                {withCredentials : true}
            );
            localStorage.setItem("accessToken", res.data.accessToken);
            console.log(res.data);
            navigate("/")

        }
        catch(error){
            console.log(error.response?.data || error.message);
        }
    };


    return (
        <>
            <form onSubmit={sendData}>
                <input type="text" name="loginId" placeholder="Enter email/phone" onChange={changed} required />
                <input type="password" name="password" placeholder="Enter password" onChange={changed} required />
                <input type="checkbox" name="rememberMe" onChange={changed} checked={user.rememberMe} />
                <button type="submit">Login</button>
            </form>
        </>
    )
}

export default Login