import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import axios from "axios";

export default function Login() {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      email: "",
      password: "",
    },
  });

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      if (localStorage.getItem("role") === "admin") {
        navigate("/showdata");
      } else if (localStorage.getItem("role") === "user") {
        navigate("/uhomepage");
      }
    }
  }, [navigate]);

  const onSubmit = async (data) => {
    try {
      setLoading(true);

      if (Object.values(data).some((value) => value === "")) {
        toast.error("Please fill in all fields");
        return;
      }

      const res = await axios.post(import.meta.env.VITE_API_URL + "/auth/login", {
        ...data
      });


      if (res.data.status !== "ok") {
        localStorage.removeItem("token");
        toast.error(
          res?.data?.error || res?.data?.message || "Invalid username or password",
        );
        return;
      }

      const token = res?.data?.data?.token;
      if (!token) {
        localStorage.removeItem("token");
        toast.error("Token not found in login response");
        return;
      }
      
      localStorage.setItem("token", token);
      localStorage.setItem("role", res?.data?.data?.role);
      toast.success("Login success");
      console.log("Token found : ", token);
      console.log("Role : ", res?.data?.data?.role);
      if (res?.data?.data?.role === "admin") {
        navigate("/showdata");
      } else if (res?.data?.data?.role === "user") {
        navigate("/dashboard");
      }
    } catch (error) {
      localStorage.removeItem("token");
      toast.error("Cannot connect to server");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="rounded-md p-4">
        <div className="flex flex-row justify-between">
          <div className="w-full h-full flex justify-center items-center py-5">
            <form onSubmit={handleSubmit(onSubmit)}>
              <h1 className="text-2xl font-bold">Login</h1>
              <div className="flex justify-center items-center gap-5">
                <div className="w-full">
                  <p>Email</p>
                  <input
                    type="email"
                    placeholder="Enter your email"
                    className="w-full border border-gray-300 rounded-md p-2"
                    {...register("email", {
                      required: "Please enter email",
                      pattern: {
                        value: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
                        message: "Invalid email format",
                      },
                    })}
                  />
                  {errors.email && <p>{errors.email.message}</p>}
                </div>
              </div>

              <div className="w-full">
                <p>Password</p>
                <input
                  placeholder="Password"
                  className="w-full border border-gray-300 rounded-md p-2"
                  type="password"
                  {...register("password", {
                    required: "Please enter password",
                  })}
                />
                {errors.password && <p>{errors.password.message}</p>}
              </div>

              <div className="w-full flex justify-start items-center mt-5">
                <button type="submit" disabled={loading} className="join-btn">
                  {loading ? "Logging in..." : "LOG IN"}
                </button>
              </div>

              <div className="w-full flex justify-center items-center mt-5">
                <p>Don't have an account?</p>
                <a href="/register">Register</a>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
