import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { CognitoUserPool, CognitoUser, AuthenticationDetails, CognitoUserSession } from 'amazon-cognito-identity-js'

const userPool = new CognitoUserPool({
  UserPoolId: import.meta.env.VITE_COGNITO_USER_POOL_ID || 'ap-northeast-1_EycBcB80k',
  ClientId: import.meta.env.VITE_COGNITO_CLIENT_ID || '6vknkcubbuaduo6g1geirmh09b',
})

type AuthContextType = {
  isAuthenticated: boolean
  token: string | null
  email: string | null
  signIn: (email: string, password: string) => Promise<void>
  signUp: (email: string, password: string) => Promise<void>
  confirmSignUp: (email: string, code: string) => Promise<void>
  signOut: () => void
}

const AuthContext = createContext<AuthContextType>({
  isAuthenticated: false, token: null, email: null,
  signIn: async () => {}, signUp: async () => {},
  confirmSignUp: async () => {}, signOut: () => {},
})

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(null)
  const [email, setEmail] = useState<string | null>(null)

  useEffect(() => {
    const user = userPool.getCurrentUser()
    if (user) {
      user.getSession((err: Error | null, session: CognitoUserSession | null) => {
        if (!err && session?.isValid()) {
          setToken(session.getIdToken().getJwtToken())
          setEmail(session.getIdToken().payload.email)
        }
      })
    }
  }, [])

  const signIn = async (email: string, password: string) => {
    return new Promise<void>((resolve, reject) => {
      const user = new CognitoUser({ Username: email, Pool: userPool })
      user.authenticateUser(new AuthenticationDetails({ Username: email, Password: password }), {
        onSuccess: (session) => {
          setToken(session.getIdToken().getJwtToken())
          setEmail(session.getIdToken().payload.email)
          resolve()
        },
        onFailure: (err) => reject(err),
      })
    })
  }

  const signUp = async (email: string, password: string) => {
    return new Promise<void>((resolve, reject) => {
      userPool.signUp(email, password, [], [], (err) => {
        if (err) reject(err)
        else resolve()
      })
    })
  }

  const confirmSignUp = async (email: string, code: string) => {
    return new Promise<void>((resolve, reject) => {
      const user = new CognitoUser({ Username: email, Pool: userPool })
      user.confirmRegistration(code, true, (err) => {
        if (err) reject(err)
        else resolve()
      })
    })
  }

  const signOut = () => {
    userPool.getCurrentUser()?.signOut()
    setToken(null)
    setEmail(null)
  }

  return (
    <AuthContext.Provider value={{ isAuthenticated: !!token, token, email, signIn, signUp, confirmSignUp, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
