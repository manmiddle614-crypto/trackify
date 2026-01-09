
"use client";

import * as React from "react";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Loader2, LogIn } from "lucide-react";

// Define the validation schema for the form
const formSchema = z.object({
  studentNumber: z.string().min(5, {
    message: "Student number must be at least 5 characters.",
  }),
  password: z.string().min(6, {
    message: "Password must be at least 6 characters.",
  }),
});

type LoginFormValues = z.infer<typeof formSchema>;

interface StudentLoginFormProps {
  onLoginSuccess: () => void;
}

export function StudentLoginForm({ onLoginSuccess }: StudentLoginFormProps) {
  const [isLoading, setIsLoading] = React.useState(false);
  const { toast } = useToast();

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      studentNumber: "",
      password: "",
    },
  });

  // Simulate a login process
  const onSubmit = (values: LoginFormValues) => {
    setIsLoading(true);

    // In a real application, you would make an API call to your backend here
    // to authenticate the user with their student number and password.
    setTimeout(() => {
      // Simulate a successful login for demonstration purposes
      console.log("Simulating login for:", values.studentNumber);
      
      toast({
        title: "Login Successful",
        description: "Welcome! The bus tracker is now active.",
        className: "bg-accent text-accent-foreground border-accent",
      });
      
      onLoginSuccess();
      
      // We don't set loading to false because the component will be unmounted
      // upon successful login. If there were an error, we would do:
      // setIsLoading(false);
    }, 1500); // Simulate network delay
  };

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle className="font-headline text-3xl">Student Login</CardTitle>
        <CardDescription>
          Please enter your student number and password to access the bus tracker.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="studentNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Student Number</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., 98765" {...field} />
                  </FormControl>
                  <FormDescription>
                    Your official university student number.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Password</FormLabel>
                  <FormControl>
                    <Input type="password" placeholder="••••••••" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <LogIn className="mr-2 h-4 w-4" />
              )}
              {isLoading ? "Signing In..." : "Sign In"}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
