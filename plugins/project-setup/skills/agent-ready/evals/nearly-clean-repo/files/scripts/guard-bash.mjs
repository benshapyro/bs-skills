// Blocks git push to main. Text match only; branch protection is the real lock.
let raw='';process.stdin.on('data',c=>raw+=c).on('end',()=>{const c=JSON.parse(raw).tool_input?.command||'';if(/git push.*\bmain\b/.test(c)){console.error('Blocked: push to main');process.exit(2)}});
