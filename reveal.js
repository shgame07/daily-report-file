const targets=[...document.querySelectorAll("[data-reveal]")];
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
if(reduce||!("IntersectionObserver" in window)){targets.forEach(el=>el.classList.add("is-visible"));}
else{
  document.documentElement.classList.add("reveal-ready");
  targets.forEach((el,i)=>el.style.setProperty("--reveal-delay",Math.min(i%4,3)*70+"ms"));
  const observer=new IntersectionObserver(entries=>{
    entries.forEach(entry=>{
      if(entry.isIntersecting){entry.target.classList.add("is-visible");observer.unobserve(entry.target);}
    });
  },{threshold:.12,rootMargin:"0px 0px -36px 0px"});
  targets.forEach(el=>observer.observe(el));
}