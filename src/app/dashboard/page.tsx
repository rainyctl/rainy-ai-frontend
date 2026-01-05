"use client";

import { useEffect, useState } from "react";
import { Card, Typography, Descriptions, Spin, Button, message, Space, Divider } from "antd";
import { useRouter } from "next/navigation";
import { LogoutOutlined, ApiOutlined } from "@ant-design/icons";
import { jwtDecode } from "jwt-decode";
import { apiBaseUrl, logoutUrl } from "@/config";

const { Title } = Typography;

interface TokenPayload {
  sub: string;
  username: string;
  iat: number;
  exp: number;
  [key: string]: string | number | undefined;
}

export default function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [tokenData, setTokenData] = useState<TokenPayload | null>(null);
  const [apiResults, setApiResults] = useState<Record<string, string>>({});
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem("auth_token") || sessionStorage.getItem("auth_token");
    if (!token) {
      message.error("Please login first");
      router.push("/login");
      return;
    }

    try {
      const payload = jwtDecode<TokenPayload>(token);
      setTokenData(payload);
    } catch (error) {
      console.error("Failed to parse token:", error);
      message.error("Invalid token");
      localStorage.removeItem("auth_token");
      sessionStorage.removeItem("auth_token");
      router.push("/login");
    } finally {
      setLoading(false);
    }
  }, [router]);

  const handleLogout = async () => {
    const token = localStorage.getItem("auth_token") || sessionStorage.getItem("auth_token");
    if (token) {
      try {
        await fetch(logoutUrl, {
          method: "POST",
          headers: {
            token: token,
          },
        });
      } catch (error) {
        console.error("Logout API call failed", error);
      }
    }

    localStorage.removeItem("auth_token");
    localStorage.removeItem("auth_user_id");
    localStorage.removeItem("auth_username");
    sessionStorage.removeItem("auth_token");
    sessionStorage.removeItem("auth_user_id");
    sessionStorage.removeItem("auth_username");
    message.success("Logged out successfully");
    router.push("/login");
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp * 1000).toLocaleString();
  };

  const testApi = async (endpoint: string) => {
    const token = localStorage.getItem("auth_token") || sessionStorage.getItem("auth_token");
    if (!token) {
      message.error("No token found");
      return;
    }

    setApiResults((prev) => ({ ...prev, [endpoint]: "Loading..." }));

    try {
      const res = await fetch(`${apiBaseUrl}${endpoint}`, {
        headers: {
          token: token,
        },
      });
      const text = await res.text();
      setApiResults((prev) => ({ ...prev, [endpoint]: `Status: ${res.status}\nBody: ${text}` }));
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      setApiResults((prev) => ({ ...prev, [endpoint]: `Error: ${errorMessage}` }));
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <Spin size="large" />
      </div>
    );
  }

  if (!tokenData) {
    return null;
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 p-4">
      <Card
        title={<Title level={3} style={{ margin: 0 }}>Dashboard</Title>}
        extra={
          <Button 
            type="primary" 
            danger 
            icon={<LogoutOutlined />} 
            onClick={handleLogout}
          >
            Logout
          </Button>
        }
        className="w-full max-w-2xl shadow-lg"
      >
        <Descriptions title="Token Information" bordered column={1}>
          <Descriptions.Item label="Username">
            {tokenData.username || "N/A"}
          </Descriptions.Item>
          <Descriptions.Item label="User ID (Subject)">
            {tokenData.sub || "N/A"}
          </Descriptions.Item>
          <Descriptions.Item label="Issued At (iat)">
            {tokenData.iat ? formatDate(tokenData.iat) : "N/A"}
          </Descriptions.Item>
          <Descriptions.Item label="Expiration (exp)">
            {tokenData.exp ? formatDate(tokenData.exp) : "N/A"}
          </Descriptions.Item>
        </Descriptions>

        <Divider />
        
        <Title level={4}>API Testing</Title>
        <Space direction="vertical" className="w-full">
          {["/hello", "/hello2", "/hello3"].map((endpoint) => (
            <Card key={endpoint} size="small" title={endpoint}>
              <Space direction="vertical" className="w-full">
                <Button 
                  icon={<ApiOutlined />} 
                  onClick={() => testApi(endpoint)}
                >
                  Test {endpoint}
                </Button>
                {apiResults[endpoint] && (
                  <div className="bg-gray-100 p-2 rounded whitespace-pre-wrap font-mono text-sm">
                    {apiResults[endpoint]}
                  </div>
                )}
              </Space>
            </Card>
          ))}
        </Space>
      </Card>
    </div>
  );
}
