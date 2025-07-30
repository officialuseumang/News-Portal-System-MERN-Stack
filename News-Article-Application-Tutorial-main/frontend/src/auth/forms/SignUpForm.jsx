import React, { useState } from "react"
import { Link, useNavigate } from "react-router-dom"

import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { Button } from "@/components/ui/button"
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { useToast } from "@/hooks/use-toast"
import GoogleAuth from "@/components/shared/GoogleAuth"

const formSchema = z.object({
  username: z
    .string()
    .min(2, { message: "Username must be atleast 2 characters" }),
  email: z.string().min({ message: "Invalid email address." }),
  password: z
    .string()
    .min(8, { message: "Password must be atleast 8 characters." }),
})

const SignUpForm = () => {
  const { toast } = useToast()
  const navigate = useNavigate()

  const [loading, setLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState(null)

  // 1. Define your form.
  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      username: "",
      email: "",
      password: "",
    },
  })

  // 2. Define a submit handler.
  async function onSubmit(values) {
    try {
      setLoading(true)
      setErrorMessage(null)

      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      })

      const data = await res.json()

      if (data.success === false) {
        setLoading(false)
        toast({ title: "Sign up failed! Please try again." })

        return setErrorMessage(data.message)
      }

      setLoading(false)

      if (res.ok) {
        toast({ title: "Sign up Successful!" })
        navigate("/sign-in")
      }
    } catch (error) {
      setErrorMessage(error.message)
      setLoading(false)
      toast({ title: "Something went wrong!" })
    }
  }

  return (
    <div className="min-h-screen mt-12 sm:mt-20">
      <div className="flex p-3 sm:p-4 lg:p-6 max-w-3xl sm:max-w-5xl mx-auto flex-col md:flex-row md:items-center gap-5 lg:gap-8">
        {/* left */}
        <div className="flex-1">
          <Link
            to={"/"}
            className="font-bold text-xl sm:text-2xl lg:text-4xl flex flex-wrap"
          >
            <span className="text-slate-500">Morning</span>
            <span className="text-slate-900">Dispatch</span>
          </Link>

          <h2 className="text-xl sm:text-2xl md:text-3xl font-bold leading-[140%] tracking-tighter pt-4 sm:pt-8 md:pt-12">
            Create a new account
          </h2>

          <p className="text-slate-500 text-sm sm:text-base font-medium leading-[140%] md:font-normal mt-2">
            Welcome to Morning Dispatch, Please provide your details
          </p>
        </div>

        {/* right */}
        <div className="flex-1 w-full">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3 sm:space-y-4">
              <FormField
                control={form.control}
                name="username"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm sm:text-base">Username</FormLabel>

                    <FormControl>
                      <Input 
                        type="text" 
                        placeholder="Username" 
                        className="text-sm sm:text-base"
                        {...field} 
                      />
                    </FormControl>

                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm sm:text-base">Email</FormLabel>

                    <FormControl>
                      <Input
                        type="email"
                        placeholder="xyz@email.com"
                        className="text-sm sm:text-base"
                        {...field}
                      />
                    </FormControl>

                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm sm:text-base">Password</FormLabel>

                    <FormControl>
                      <Input
                        type="password"
                        placeholder="Password"
                        className="text-sm sm:text-base"
                        {...field}
                      />
                    </FormControl>

                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button
                type="submit"
                className="bg-blue-500 w-full text-sm sm:text-base py-2 sm:py-3"
                disabled={loading}
              >
                {loading ? (
                  <span className="animate-pulse">Loading...</span>
                ) : (
                  <span>Sign Up</span>
                )}
              </Button>

              <GoogleAuth />
            </form>
          </Form>

          <div className="flex gap-2 text-xs sm:text-sm mt-4 sm:mt-5 justify-center md:justify-start">
            <span>Have an account?</span>

            <Link to="/sign-in" className="text-blue-500 hover:underline">
              Sign In
            </Link>
          </div>

          {errorMessage && <p className="mt-4 sm:mt-5 text-red-500 text-sm text-center md:text-left">{errorMessage}</p>}
        </div>
      </div>
    </div>
  )
}

export default SignUpForm
