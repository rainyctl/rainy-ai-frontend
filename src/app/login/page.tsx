"use client";
import React from "react";
import { Form, Input, Button, Checkbox, Card, Typography, message } from "antd";
import { UserOutlined, LockOutlined } from "@ant-design/icons";
import { useRouter } from "next/navigation";
import { loginUrl } from "@/config";
import { jwtDecode } from "jwt-decode";

export default function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = React.useState(false);

  const onFinish = async (values: {
    username: string;
    password: string;
    remember?: boolean;
  }) => {
    setLoading(true);
    try {
      const res = await fetch(loginUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: values.username,
          password: values.password,
        }),
      });
      const data: {
        code: number;
        message: string;
        data?: { token: string };
      } = await res.json();
      if (data && typeof data.code === "number" && data.data?.token) {
        const token = data.data.token;
        const storage = values.remember ? localStorage : sessionStorage;
        const otherStorage = values.remember ? sessionStorage : localStorage;

        storage.setItem("auth_token", token);
        otherStorage.removeItem("auth_token");
        otherStorage.removeItem("auth_user_id");
        otherStorage.removeItem("auth_username");

        try {
          const payload = jwtDecode<{ sub: string; username: string }>(token);
          if (payload) {
            if (payload.sub) storage.setItem("auth_user_id", payload.sub);
            if (payload.username)
              storage.setItem("auth_username", payload.username);
          }
        } catch (e) {
          console.error("Failed to decode token", e);
        }
        message.success("Login successful");
        router.push("/dashboard");
      } else {
        message.error(data?.message || "Login failed");
      }
    } catch {
      message.error("Network error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        padding: 24,
      }}
    >
      <Card style={{ width: 360 }}>
        <Typography.Title
          level={3}
          style={{ textAlign: "center", marginBottom: 24 }}
        >
          Sign In
        </Typography.Title>
        <Form name="login" layout="vertical" onFinish={onFinish}>
          <Form.Item
            name="username"
            label="Username"
            rules={[
              { required: true, message: "Please enter your username" },
            ]}
          >
            <Input
              prefix={<UserOutlined />}
              placeholder="your username"
              autoComplete="username"
            />
          </Form.Item>
          <Form.Item
            name="password"
            label="Password"
            rules={[
              { required: true, message: "Please enter your password" },
              { min: 6, message: "Password must be at least 6 characters" },
              { max: 32, message: "Password must be at most 32 characters" },
            ]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="Your password"
              autoComplete="current-password"
            />
          </Form.Item>
          <Form.Item name="remember" valuePropName="checked">
            <Checkbox>Remember me</Checkbox>
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" block loading={loading}>
              Log In
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
}
