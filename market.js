(()=>{
const root=document.getElementById('store'), el=id=>document.getElementById('m'+id)
const goods=[['Studio Air',2499,'Headphones','Ivory · Wireless · 30 hours'],['Bass Pro',3299,'Headphones','Black · Noise cancelling · 40 hours'],['Classic Gold',1899,'Watches','Leather strap · Quartz · 38 mm'],['Echo Mini',1299,'Speakers','Portable · Bluetooth · 12 hours']]
const key='jarvisMarket1',fresh=()=>({user:'',accounts:[['student','Jarvis123']],cart:[0,0,0,0],orders:[],done:[],deal:false})
let s=JSON.parse(sessionStorage.getItem(key)||'null')||fresh(),page='shop',item=0,q='',cat=0,sort=0
const save=()=>sessionStorage.setItem(key,JSON.stringify(s))
const money=n=>'₹'+n.toLocaleString('en-IN',{maximumFractionDigits:2})
const btn=(id,text,primary=false)=>`<button type="button" id="m${id}" class="${primary?'mbuy':''}">${text}</button>`
const tasks=['Sign in','Search for headphones','Add Studio Air','Order Studio Air','View the order in history']
function progress(){
 save()
 el('tasks').innerHTML=`<h2>Practice task · ${s.done.filter(Boolean).length}/5</h2><progress max="5" value="${s.done.filter(Boolean).length}"></progress>`+tasks.map((t,i)=>`<p>${s.done[i]?'✅':'○'} &nbsp;${t}</p>`).join('')
}
function list(){
 let ids=goods.map((_,i)=>i).filter(i=>(!cat||goods[i][2]===el('cat').value)&&goods[i].join(' ').toLowerCase().includes(q.trim().toLowerCase()))
 if(sort)ids.sort((a,b)=>(goods[a][1]-goods[b][1])*(sort===1?1:-1))
 el('goods').innerHTML=ids.map(card).join('')||'No products found'
}
function card(i){
 const [name,price,type,desc]=goods[i]
 return `<div class="mbox"><button class="mphoto" id="mpic${i}" aria-label="View ${name}" style="background-position:${i%2*100}% ${i<2?12:88}%"></button><small>${type.toUpperCase()}</small><div><button class="mname" id="mdetail${i}">${name}</button></div>${page==='detail'?'<p>'+desc+'</p>':''}<div class="mrow"><strong>${money(price)}</strong>${btn('add'+i,'+ Add to cart',true)}</div></div>`
}
function render(msg=''){
 const count=s.cart.reduce((a,b)=>a+b,0),sub=s.cart.reduce((a,b,i)=>a+b*goods[i][1],0),total=s.deal?sub*.9:sub
 const orders=s.orders.filter(o=>o.user===s.user)
 let html=''
 if(page==='shop')html=`<div class="mrow"><input type="search" id="msearch" aria-label="Search products" placeholder="Search headphones, watches…"><select aria-label="Category" id="mcat"><option>All categories</option><option>Headphones</option><option>Watches</option><option>Speakers</option></select><select aria-label="Sort" id="msort"><option>Featured</option><option>Price ↑</option><option>Price ↓</option></select></div><div id="mgoods"></div>`
 if(page==='detail')html=card(item)
 if(['login','register'].includes(page)){
 const reg=page==='register'
 html=`<h2>${reg?'Register':'Sign in'}</h2><p>Demo account &nbsp; student / Jarvis123</p><p>Use invented credentials only. Demo data stays in this tab until reset or close.</p><form id="mauth" autocomplete="off"><label>Username<input id="muser" required pattern="[A-Za-z0-9_]{3,24}" placeholder="3–24 letters, digits or underscores"></label><label>Practice password<input type="password" id="mpass" autocomplete="new-password" minlength="6" required placeholder="At least 6 characters"></label><div class="mrow"><button class="mbuy" id="msign">${reg?'Create account':'Sign in'}</button>${reg?btn('login2','Back to sign in'):btn('register','Register')}</div></form>`
 }
 if(page==='cart')html='<h2>Your cart</h2>'+(count?s.cart.map((n,i)=>n?`<div class="mrow"><strong>${goods[i][0]}</strong>${btn('minus'+i,'−')} ${n} ${btn('plus'+i,'+')} ${money(n*goods[i][1])} ${btn('remove'+i,'Remove')}</div>`:'').join('')+`<hr><p>Subtotal &nbsp; ${money(sub)} · Try JARVIS10 for 10% off</p><form class="mrow" id="moffer"><input id="mcoupon" aria-label="Coupon" placeholder="Coupon code" required><button id="mapply">Apply</button></form><p>${s.deal?'JARVIS10 applied · You save '+money(sub/10):''}</p><div class="mrow"><strong id="mtotal">Total ${money(total)}</strong>${btn('checkout','Checkout',true)}</div>`:'Your cart is empty.')
 if(page==='pay')html=`<h2>Checkout · ${money(total)}</h2><p>Use a fictional address. No money will be charged.</p><form id="mpayform" autocomplete="off"><label>Demo address<input id="maddress" placeholder="12 Test Street, Chennai" required></label><label>PIN code<input id="mpin" inputmode="numeric" pattern="[1-9][0-9]{5}" required placeholder="600001"></label><label>Mock payment<select id="mpayment"><option>Success</option><option>Declined</option></select></label><button id="mplace" class="mbuy">Place order</button></form>`
 if(page==='success')html=`<h2>Order confirmed</h2><strong id="morderid">${orders[0].id}</strong><p>Mock payment successful · ${money(orders[0].total)}</p>${btn('view','View order',true)}`
 if(page==='orders')html='<h2>Order history</h2>'+(orders.map(o=>`<strong>${o.id} · ${money(o.total)}</strong><p>${o.items.map((n,i)=>n?goods[i][0]+' × '+n:'').filter(Boolean).join(', ')}</p><p>${o.cancel?'Cancelled':'Confirmed'}</p>${o.cancel?'':btn('cancel'+s.orders.indexOf(o),'Cancel order')}<hr>`).join('')||'No orders yet.')
 if(page==='tests')html='<h2>Test cases</h2><ol>'+['Register twice with the same username → duplicate blocked.','Use a wrong password → login fails.','Search xyz → no results. Clear and filter Headphones → two products.','Sort by lowest price → Echo Mini first across all categories.','Add Studio Air twice → ₹4,998. Remove it → empty cart.','Apply BAD on a fresh cart → total unchanged. JARVIS10 on one Studio Air → ₹2,249.10.','Enter a five-digit PIN → submission blocked.','Select Declined → cart retained. Retry Success → order confirmed.','Cancel the order and refresh → history still shows Cancelled after reopening Orders.'].map(t=>'<li>'+t+'</li>').join('')+'</ol>'+examples.map(([name,code],i)=>`<details><summary>${name}</summary>${btn('copy'+i,'Copy code')}<pre>${code}</pre></details>`).join('')
 root.innerHTML=`<small>REAL-WORLD PROJECT &nbsp; / &nbsp; E-COMMERCE</small><div class="mrow"><h1>JARVIS Market</h1>${btn('shop','Shop')}${s.user?btn('orders','Orders')+btn('logout','Logout · '+s.user):btn('login','Sign in')}${btn('cart','Cart ('+count+')',true)}</div><div class="mlayout"><div style="min-width:0"><div id="mstatus" role="status">${msg}</div><div class="${page==='shop'||page==='detail'?'':'mbox'}">${html}</div></div><div class="mbox"><div id="mtasks"></div><hr>${btn('tests','Test cases')} ${btn('reset','Reset data')}<p>Practice only · Mock payments</p><small>Demo login</small><p>student / Jarvis123</p></div></div>`
 if(page==='shop'){el('search').value=q;el('cat').selectedIndex=cat;el('sort').selectedIndex=sort;list()}
 progress()
}

root.oninput=e=>{
 if(e.target===el('search')){
 q=e.target.value
 if(q.trim().toLowerCase()==='headphones')s.done[1]=true
 list();progress()
 }
}
root.onchange=e=>{
 if(['mcat','msort'].includes(e.target.id)){cat=el('cat').selectedIndex;sort=el('sort').selectedIndex;list()}
}
root.onclick=async e=>{
 const b=e.target.closest('button[type=button]')
 if(!b)return
 const id=b.id.slice(1),action=id.replace(/\d+$/,''),i=Number(id.slice(action.length))
 let msg=''
 switch(action){
 case 'reset':s=fresh();q='';sort=cat=0;page='shop';break
 case 'logout':s.user='';s.cart.fill(0);s.deal=false;s.done=[];q='';cat=sort=0;page='shop';break
 case 'pic':case 'detail':item=i;page='detail';break
 case 'add':case 'plus':s.cart[i]++;if(!i)s.done[2]=true;msg=goods[i][0]+' added to cart';break
 case 'minus':s.cart[i]--;break
 case 'remove':s.cart[i]=0;break
 case 'checkout':page=s.user?'pay':'login';if(!s.user)msg='Sign in to continue with your cart.';break
 case 'view':case 'orders':page='orders';if(s.orders.some(o=>o.user===s.user&&o.items[0]))s.done[4]=true;break
 case 'cancel':s.orders[i].cancel=true;msg='Order cancelled';break
 case 'copy':try{await navigator.clipboard.writeText(examples[i][1]);b.textContent='Copied'}catch{b.textContent='Select the code below'}return
 default:page=action
 }
 if(!s.cart.some(Boolean))s.deal=false
 render(msg)
 if(!['plus','minus','remove'].includes(action))window.scrollTo(0,0)
}
root.onsubmit=e=>{
 e.preventDefault()
 const error=t=>el('status').textContent=t
 if(e.target.id==='mauth'){
 const u=el('user').value,p=el('pass').value,a=s.accounts.find(x=>x[0]===u)
 if(page==='register'){
 if(a)return error('Username already exists')
 s.accounts.push([u,p])
 }else if(!a||p!==a[1])return error('Invalid username or password')
 s.user=u;s.done[0]=true;page=s.cart.some(Boolean)?'cart':'shop';render('Signed in')
 }else if(e.target.id==='moffer'){
 if(el('coupon').value.trim().toUpperCase()!=='JARVIS10')return error('Invalid coupon')
 s.deal=true;render('Coupon applied')
 }else if(e.target.id==='mpayform'){
 if(el('address').value.trim().length<5)return error('Enter a longer demo address')
 if(el('payment').selectedIndex)return error('Payment declined. Try again.')
 s.orders.unshift({user:s.user,id:'JM-'+(1042+s.orders.length),items:s.cart,total:s.cart.reduce((a,n,i)=>a+n*goods[i][1],0)*(s.deal?.9:1)})
 if(s.cart[0])s.done[3]=true
 s.cart=[0,0,0,0];s.deal=false;page='success';render()
 }
}
const url=location.origin+location.pathname+'#lab/market'
const steps=['reset','login',['user','student'],['pass','Jarvis123'],'sign',['search','headphones'],'add0','cart',['coupon','JARVIS10'],'apply','checkout',['address','12 Test Street, Chennai'],['pin','600001'],'place']
const examples=[['Playwright · TypeScript',`import { test, expect } from '@playwright/test'
test('Studio Air checkout', async ({ page }) => {
  await page.goto('${url}')
${steps.map(x=>typeof x==='string'?`  await page.locator('#m${x}').click()`:`  await page.locator('#m${x[0]}').fill('${x[1]}')`).join('\n')}
  await expect(page.locator('#morderid')).toHaveText('JM-1042')
})`],['Selenium · Java',`import org.openqa.selenium.By;
import org.openqa.selenium.chrome.ChromeDriver;
import java.time.Duration;

public class MarketTest {
  public static void main(String[] args) {
    ChromeDriver d = new ChromeDriver();
    try {
      d.manage().timeouts().implicitlyWait(Duration.ofSeconds(10));
      d.get("${url}");
${steps.map(x=>typeof x==='string'?`      d.findElement(By.id("m${x}")).click();`:`      d.findElement(By.id("m${x[0]}")).sendKeys("${x[1]}");`).join('\n')}
      if (!d.findElement(By.id("morderid")).getText().equals("JM-1042"))
        throw new AssertionError("Unexpected order ID");
    } finally { d.quit(); }
  }
}`]]
window.showMarket=()=>{page='shop';render()}
})()
