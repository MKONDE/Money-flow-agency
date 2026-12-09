import Link from "next/link";
import { LoginForm } from "./login-form";

export default function LoginPage() {
  return <><section className="page-hero"><div className="container"><div className="section-kicker">SECURE ACCESS</div><h1>Welcome<br/><em>back.</em></h1><p>Sign in to your Money Flow Agency account. Your role determines which private workspace you can access.</p></div></section><section className="content-section"><div className="container form-shell"><LoginForm/><p className="form-note" style={{marginTop:18}}>New customer? <Link className="text-link" href="/register">Create a customer account →</Link></p><p className="form-note">Want to join the network as an agent? <Link className="text-link" href="/become-agent">Apply as an agent →</Link></p></div></section></>;
}
