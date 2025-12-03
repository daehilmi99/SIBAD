export default function Footer(){
  return (
    <footer className="footer">
      <div className="container">
        <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', gap:12}}>
          <div className="muted">© {new Date().getFullYear()} SIBAD — Tenang Bae, Aja Risi.</div>
          <div className="muted">Built for community use</div>
        </div>
      </div>
    </footer>
  )
}
