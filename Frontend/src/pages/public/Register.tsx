import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

export default function Register() {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      phoneNumber: "",
      provider: "LOCAL",
      providerID: null,
      password: "",
      confirmPassword: "",
    },
  });

  const password = watch("password");

  const onSubmit = async (data) => {
    try {
      setLoading(true);
      if (Object.values(data).every((value) => value !== "")) {
        const { confirmPassword, ...payload } = data;
        const res = await fetch("http://localhost:9009/auth/register", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        });

        const result = await res.json();

        if (res.ok) {
          toast.success("Success");
          reset();
          setTimeout(() => {
            navigate("/login");
          }, 1000);
        } else {
          toast.error(result.error || "Register failed");
        }
      } else {
        toast.error("Please fill in all fields");
      }
    } catch (error) {
      toast.error("Something went wrong");
      console.error(error);
    } finally {
      setTimeout(() => {
        setLoading(false);
      }, 1000);
    }
  };

  return (
    <div>
      <div className="rounded-md p-4">
        <div className="flex flex-row justify-between">
          <div className="w-full h-full flex justify-center items-center py-5">
            <form onSubmit={handleSubmit(onSubmit)}>
              <h1 className="text-2xl font-bold">Register</h1>
              <div className="flex justify-center items-center gap-5">
                <div className="w-full">
                  <p>Firstname</p>
                  <input
                    type="text"
                    placeholder="Firstname"
                    className="w-full border border-gray-300 rounded-md p-2"
                    {...register("firstName", {
                      required: "Please enter first name",
                    })}
                  />
                  {errors.firstName && <p>{errors.firstName.message}</p>}
                </div>
              </div>
              <div className="w-full">
                <p>Lastname</p>
                <input
                  type="text"
                  placeholder="Lastname"
                  className="w-full border border-gray-300 rounded-md p-2"
                  {...register("lastName", {
                    required: "Please enter lastname",
                    pattern: {
                      value: /^[A-Za-z]+(?:[ ][A-Za-z]+)*$/,
                      message: "Invalid lastname format",
                    },
                    maxLength: {
                      value: 100,
                      message: "Fullname must be less than 100 characters",
                    },
                    minLength: {
                      value: 3,
                      message: "Fullname must be at least 3 characters",
                    },
                  })}
                />
                {errors.lastName && <p>{errors.lastName.message}</p>}
              </div>
              {/* Phone Number */}
              <div className="w-full">
                <p>Phone Number</p>
                <input
                  type="text"
                  placeholder="Phone Number"
                  className="w-full border border-gray-300 rounded-md p-2"
                  {...register("phoneNumber", {
                    required: "Please enter phone number",
                    pattern: {
                      value: /^[0-9]+$/,
                      message: "Invalid phone number format",
                    },
                    maxLength: {
                      value: 15,
                      message: "Phone number must be less than 15 characters",
                    },
                    minLength: {
                      value: 10,
                      message: "Phone number must be at least 10 characters",
                    },
                  })}
                />
                {errors.phoneNumber && <p>{errors.phoneNumber.message}</p>}
              </div>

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

              <div className="w-full">
                <p>Password</p>
                <input
                  placeholder="Password"
                  className="w-full border border-gray-300 rounded-md p-2"
                  type="password"
                  {...register("password", {
                    required: "Please enter password",
                    // pattern: {
                    //   value:
                    //     /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
                    //   message:
                    //     "Password must be at least 4 characters long and contain at least one lowercase letter, one uppercase letter, one number, and one special character",
                    // },
                    // maxLength: {
                    //   value: 100,
                    //   message: "Password must be less than 100 characters",
                    // },
                    // minLength: {
                    //   value: 4,
                    //   message: "Password must be at least 8 characters",
                    // },
                  })}
                />
                {errors.password && <p>{errors.password.message}</p>}
              </div>

              <div className="w-full">
                <p>Confirm Password</p>
                <input
                  placeholder="Confirm Password"
                  className="w-full border border-gray-300 rounded-md p-2"
                  type="password"
                  {...register("confirmPassword", {
                    required: "Please enter confirm password",
                    validate: (value) =>
                      value === password || "Passwords do not match",
                  })}
                />
                {errors.confirmPassword && (
                  <p>{errors.confirmPassword.message}</p>
                )}
              </div>

              <div className="w-full flex justify-start items-center mt-5">
                <button type="submit" disabled={loading} className="join-btn">
                  {loading ? "Signing up..." : "Sign up"}
                </button>
              </div>
              <div className="w-full flex justify-center items-center mt-5">
                <p>Already have an account?</p>
                <a href="/login">Login</a>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
