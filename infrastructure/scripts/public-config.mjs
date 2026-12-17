// Print only public SPA keys. Never forward arbitrary stack outputs.
let input=''
for await(const chunk of process.stdin)input+=chunk
const outputs=Object.fromEntries(JSON.parse(input).map(x=>[x.OutputKey,x.OutputValue]))
const keys={API_BASE_URL:'ApiBaseUrl',COGNITO_USER_POOL_ID:'UserPoolId',COGNITO_CLIENT_ID:'ClientId',COGNITO_DOMAIN:'CognitoDomain',AUTH_REDIRECT_URL:'RedirectUrl'}
console.log('VITE_API_MODE=real')
for(const [key,output] of Object.entries(keys)){
 if(!outputs[output])throw Error('Missing stack output '+output)
 console.log('VITE_'+key+'='+outputs[output])
}
