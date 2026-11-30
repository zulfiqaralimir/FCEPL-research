// app/stock/page.tsx

export default function StockPage() {
    return (
      <div>
        <h1 className="text-2xl font-bold mb-1">FCEPL Stock Overview</h1>
        <p className="mb-4 text-sm text-slate-500">Last price: <strong>157.50 PKR</strong> (+5.66, +3.73%) · as of Mon, 30 Nov 2026, 2:25 PM · Source: PSX</p>
  
        <div className="grid grid-cols-2 gap-4 bg-white shadow-md p-6 rounded-md">
          <div><strong>Open:</strong> 152.25 PKR</div>
          <div><strong>High:</strong> 162.25 PKR</div>
          <div><strong>Low:</strong> 151.90 PKR</div>
          <div><strong>Volume:</strong> 2,355,722</div>
          <div><strong>Day Range:</strong> 151.90 – 162.25 PKR</div>
          <div><strong>52-Week Range:</strong> 63.86 – 162.25 PKR</div>
          <div><strong>Circuit Breaker:</strong> 136.66 – 167.02 PKR</div>
          <div><strong>LDCP:</strong> 151.84 PKR</div>
          <div><strong>P/E Ratio (TTM):</strong> 18.68</div>
          <div><strong>1-Year Change:</strong> <span className="text-green-600">+85.75%</span></div>
          <div><strong>YTD Change:</strong> <span className="text-green-600">+82.17%</span></div>
        </div>
      </div>
    );
  }
  