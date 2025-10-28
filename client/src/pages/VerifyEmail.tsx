import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, CheckCircle, XCircle } from "lucide-react";

export default function VerifyEmail() {
  const [, setLocation] = useLocation();
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [message, setMessage] = useState("");

  const token = window.location.pathname.split("/verify-email/")[1];

  useEffect(() => {
    const verifyEmail = async () => {
      try {
        const response = await fetch(`/api/auth/verify/${token}`);
        const data = await response.json();

        if (response.ok) {
          setStatus("success");
          setMessage(data.message || "Email verificado exitosamente");
          
          // Redirigir después de 3 segundos
          setTimeout(() => {
            setLocation("/");
          }, 3000);
        } else {
          setStatus("error");
          setMessage(data.error || "Error al verificar email");
        }
      } catch (error) {
        setStatus("error");
        setMessage("Error al conectar con el servidor");
      }
    };

    if (token) {
      verifyEmail();
    } else {
      setStatus("error");
      setMessage("Token de verificación no válido");
    }
  }, [token, setLocation]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-sky-50 to-sky-100 dark:from-gray-900 dark:to-gray-800 p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-2xl flex items-center gap-2">
            {status === "loading" && <Loader2 className="h-6 w-6 animate-spin" />}
            {status === "success" && <CheckCircle className="h-6 w-6 text-green-500" />}
            {status === "error" && <XCircle className="h-6 w-6 text-red-500" />}
            Verificación de Email
          </CardTitle>
          <CardDescription>
            {status === "loading" && "Verificando tu email..."}
            {status === "success" && "¡Email verificado exitosamente!"}
            {status === "error" && "Error en la verificación"}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-center text-muted-foreground">
            {message}
          </p>
          {status === "success" && (
            <p className="text-center text-sm text-muted-foreground">
              Serás redirigido automáticamente...
            </p>
          )}
          {status === "error" && (
            <Button 
              onClick={() => setLocation("/")} 
              className="w-full"
              data-testid="button-back-home"
            >
              Volver al inicio
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
