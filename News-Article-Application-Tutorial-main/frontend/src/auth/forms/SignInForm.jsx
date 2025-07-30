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
import { useDispatch, useSelector } from "react-redux"
import {
  signInFailure,
  signInStart,
  signInSuccess,
} from "@/redux/user/userSlice"
import GoogleAuth from "@/components/shared/GoogleAuth"
import TestAdminLogin from "@/components/TestAdminLogin"

const formSchema = z.object({
  email: z.string().min({ message: "Invalid email address." }),
  password: z
    .string()
    .min(8, { message: "Password must be atleast 8 characters." }),
})

const SignInForm = () => {
  const { toast } = useToast()
  const navigate = useNavigate()

  const dispatch = useDispatch()

  const { loading, error: errorMessage } = useSelector((state) => state.user)

  // 1. Define your form.
  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  })

  // 2. Define a submit handler.
  async function onSubmit(values) {
    try {
      dispatch(signInStart())

      const res = await fetch("/api/auth/signin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      })

      const data = await res.json()

      if (data.success === false) {
        toast({ title: "Sign in failed! Please try again." })

        dispatch(signInFailure(data.message))
      }

      if (res.ok) {
        dispatch(signInSuccess(data))

        toast({ title: "Sign in Successful!" })
        navigate("/")
      }
    } catch (error) {
      toast({ title: "Something went wrong!" })
      dispatch(signInFailure(error.message))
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
            Sign in to your account.
          </h2>

          <p className="text-slate-500 text-sm sm:text-base font-medium leading-[140%] md:font-normal mt-2">
            Welcome back, Please provide your details
          </p>
        </div>

        {/* right */}
        <div className="flex-1 w-full">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3 sm:space-y-4">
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
                  <span>Sign In</span>
                )}
              </Button>

              <GoogleAuth />

              {/* Test Admin Login - Remove after Firebase is set up */}
              <div className="mt-3 sm:mt-4">
                <TestAdminLogin />
              </div>
            </form>
          </Form>

          <div className="flex gap-2 text-xs sm:text-sm mt-4 sm:mt-5 justify-center md:justify-start">
            <span>Don't have an account?</span>

            <Link to="/sign-up" className="text-blue-500 hover:underline">
              Sign Up
            </Link>
          </div>

          {errorMessage && <p className="mt-4 sm:mt-5 text-red-500 text-sm text-center md:text-left">{errorMessage}</p>}
        </div>
      </div>
    </div>
  )
}

export default SignInForm
