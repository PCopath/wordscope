On a normal day, “my Next.js app is mining crypto for someone else” should not be a real sentence.

Yet that’s exactly what some developers woke up to this week. Their CPU pinned to 100%. Random processes renamed to look like Nginx or Apache. Cron jobs quietly reinstalling malware on every reboot. And the entry point wasn’t a sketchy npm package or a leaked SSH key.

It was React.

More specifically, React Server Components and the protocol that makes them feel “magical.”

When the React team published a security advisory on December 3 describing an unauthenticated remote code execution vulnerability (CVE-2025–55182, a full CVSS 10.0), they weren’t exaggerating the severity. Any vulnerable server that could be reached over the network could be convinced to run arbitrary code — no login needed.

Let’s unpack what actually went wrong, why it hit so many servers, and what we should learn from it as engineers.

This isn’t just a “patch now” story.

It’s a story about trust.

What React was trying to do (and why it’s genuinely clever)
Before we talk about the exploit, we need a mental model of what React Server Components (RSC) and Server Actions are doing.

In the old-school model, your app looked roughly like this:

The frontend ships JavaScript to the browser.
That JavaScript talks to a backend API.
The backend talks to the database.
Clear boundaries. The browser never talks to the DB directly. The backend acts like a bouncer, making sure requests are safe and authorized.

React Server Components change the shape of that conversation.

Instead of the browser downloading a dumb shell and then filling it via REST calls, RSC lets the server pre-build React components using server-only logic (database access, secrets, etc.) and then stream those components down to the client in a special format.

To make that work, React invented a custom wire format called the Flight protocol:

The server renders components and encodes them into a series of “chunks”.

Those chunks can represent:

Plain values (strings, numbers, JSON-ish data).
References to other chunks.
Promises (for data that isn’t ready yet).
The client (or server) reads those chunks, resolves references, and reconstructs the component tree.

On top of that, Server Actions let you write functions that live on the server and call them from forms or UI events as if they were local. To make this feel seamless, React:

Injects hidden form fields with action identifiers.
Serializes bits of closure state (like IDs from the surrounding component) into encrypted blobs in the form.
Recreates that state on the server when the action runs — so your intuitive “just use the variable from above” code keeps working.
From a developer-experience angle, this is brilliant. You write intuitive React. React handles the weird serialization stuff.

But any time you invent a new protocol that turns user-controlled HTTP bodies into runtime objects and function calls, you’re building a tiny language that sits right at the trust boundary.

And that’s where things cracked.

The one missing check that turned into “React to Shell”
The vulnerability has been nicknamed React2Shell (a nod to Log4Shell) and lives in the logic that decodes Flight payloads on the server.

Here’s the core idea, simplified:

1. Flight uses special syntax inside chunks to say things like:
“Chunk 1 depends on Chunk 0.”
“This value is a promise; its actual value will arrive later.”
2. To do that, React treats some values as “thenables” — objects with a .then property that look like promises.
3. When the server receives chunks, it walks these structures, follows references, and eventually awaits these “promises” so it can reconstruct the data.
The bug:

React’s decoder would happily follow references like “give me the .then of this object” without checking that .then actually belonged to that object (via hasOwnProperty or a similar guard).

In JavaScript, that’s a big deal, because:

Everything is an object.
Objects inherit from prototypes.
If you can reach into the prototype chain, you can often reach things like constructor.
The exploit chains those behaviors roughly like this (leaving out some details on purpose):

Send a malicious Flight payload that forges a fake “promise-like” chunk with a custom then reference.
Abuse the missing safety check to point that then at something the attacker wants — eventually reaching the Function constructor, which can turn strings into executable code.
Combine that with how Server Actions use form data getters and a prefix + id pattern to build up code that’s run on the server.
Result: the attacker controls a string that gets fed into a function constructor on the server. That gives them remote code execution in the Node.js process.
This is all happening before authentication. No login. No cookies with special privileges. Just an HTTP request to a server function endpoint or anything that speaks Flight.

React’s own advisory is blunt about this: an unauthenticated attacker can craft a malicious HTTP request that, when deserialized, achieves RCE on the server.

That’s why this scored a perfect 10.0.

Why so many apps were exposed (even “simple” ones)
At first glance, you might think:

“Okay, but I’m not using Server Components. I’m just building a basic app with Next.js. I’m fine…right?”

Not necessarily.

The vulnerable code lives in packages like react-server-dom-webpack, react-server-dom-parcel, and react-server-dom-turbopack in React 19.0–19.2.0.

Those packages are pulled in by frameworks and bundlers that support RSC, including:

Next.js
React Router (RSC APIs)
Waku
Parcel RSC
Vite’s RSC plugin
Redwood SDK
Here’s the kicker:

For many frameworks — especially Next.js with the App Router — RSC is effectively on by default.

So you could:

Scaffold a brand new project with create-next-app.
Never write a single explicit Server Component.
Still be running a server that will happily accept Flight requests and hit the vulnerable code path.
Security researchers and cloud vendors quickly realized what that meant:

Wiz reported that about 39% of cloud environments contained vulnerable React/Next.js instances.
AWS’s threat intel team observed state-linked groups exploiting the bug within hours of disclosure.
This went from “interesting research write-up” to “internet-scale zero day” in record time.

A real-world hack: when your Next.js app becomes a miner
We also don’t have to imagine how this could be abused. We’ve already seen it.

One developer shared how their Next.js app, deployed via Coolify on Hetzner, was compromised:

The attacker used the React2Shell exploit to get code execution inside the Next.js container.
The container was running as root, which meant the attacker now had root on the host.
They installed a crypto miner, renamed processes to look like normal web servers, and added cron/systemd entries so the malware survived reboots.
The app stopped serving traffic. The box just crunched hashes for someone else’s wallet.
All from a single HTTP request against a framework that was still on a vulnerable version.

This is the part that bothers me the most:

The developer didn’t enable some exotic feature. They didn’t opt into a “dangerous mode.”

They just trusted the default.

Even the defenses had a bad day
To their credit, the React team didn’t handle this alone. They coordinated with major hosting providers and CDNs to ship firewall rules that try to block known exploit shapes at the edge.

But when you’re patching at the edge, you’re operating under pressure.

Get Cordero Core’s stories in your inbox
Join Medium for free to get updates from this writer.

Enter your email
Subscribe
Cloudflare published a postmortem explaining how, while working on WAF rules to detect this vulnerability, they accidentally took down part of their own network:

They increased the body buffer size from 128 KB to 1 MB so they could inspect entire Flight payloads for malicious patterns.
That change interacted badly with an internal WAF testing tool.
They pushed a second global config change to turn that tool off.
In one version of their proxy, that kill switch caused a Lua rule to hit a nil field and throw an exception.
Result: for about 25–35 minutes, ~28% of HTTP traffic through Cloudflare saw 500 errors.
So React gets a 10.0 RCE.

Cloudflare tries to catch it at the edge.

The mitigation itself contributes to an outage.

Same vulnerability. Two very different failure modes.

Okay, what do I actually do?
If you’re building anything with React right now, here’s the practical part.

1. Patch your stack. Today.
React has shipped fixed versions:

React RSC packages: 19.0.1, 19.1.2, 19.2.1.
Next.js: patched releases for 15.0.x through 16.0.x (e.g., 15.0.5, 15.5.7, 16.0.7).
Check your package.json and upgrade to:

npm install react@latest react-dom@latest
npm install next@<patched-version-for-your-line>
If you’re on a vulnerable Next.js canary, follow the downgrade/upgrade guidance from the official advisory.

Then redeploy. A server restart is not enough.

2. Assume compromise if you were exposed
If you know you were:

Running a vulnerable version,
On a publicly reachable server,
For any non-trivial amount of time after December 3,
you should treat that box as potentially compromised.

At minimum:

Rotate credentials and secrets that lived on that host.
Check logs for weird POST requests, unusual execution times, or sudden CPU spikes.
Look for unexpected processes, cron entries, or systemd services.
If your app was running in Docker, also double-check which user the container runs as. If it’s root, fix that now — this vulnerability just turned that into a much bigger deal.

3. Don’t rely on WAFs as your primary fix
Vercel, Cloudflare, AWS, Akamai, Fastly, and others have deployed WAF rules to block known exploit patterns for React2Shell. That’s good. It buys time.

But:

WAF rules match patterns.
Attackers can evolve payloads.
Some apps won’t sit behind those providers at all.
Edge mitigations are defense in depth, not your patch strategy. The only real fix is upgrading React/Next and redeploying.

What this teaches us about “trust” in our systems
The easy takeaway is: “React had a bug. Bugs happen. Patch and move on.”

I think there’s more there for us as engineers.

Here are a few lessons I’m sitting with.

1. Serialization is always a security boundary
Whenever you:

Take in data from outside your trust zone,
Deserialize it into rich objects,
And let those objects influence control flow,
you have created an attack surface. Whether you call it Flight, protobufs, or “just JSON with extras,” the principle doesn’t change.

If you’re designing your own internal protocols:

Be explicit about what’s allowed — not just what’s convenient.
Guard anything that reaches into prototypes, constructors, or dynamic evaluation.
Assume someone will try to fake “internal” data structures from the outside.
2. “Magic” DX hides real complexity
React’s server features give us a beautiful story:

Write intuitive async code.
Pass promises to client components.
Inline server actions in your forms.
Let React serialize and rehydrate state automatically.
All of that magic sits on top of protocols and mechanisms that are hard to reason about in your head. That doesn’t make them bad. But it does mean:

More value = more attention from attackers.
More complexity = more places a subtle missing check can have huge impact.
If you’re building magical abstractions, budget time for threat modeling and internal red teaming, not just developer experience.

3. Defaults carry moral weight
Most of the people affected by this never “opted in” to risk. They created a new app with a modern framework and shipped it.

The framework authors set the defaults.

The rest of us lived with the consequences.

I don’t say that to assign blame. The React and Next teams responded quickly and transparently. Their timeline — from private report on November 29 to public fix on December 3 — is frankly impressive.

But as a community, we should take defaults seriously:

If a feature meaningfully changes the attack surface, consider making it opt-in, at least at first.
Document the threat model alongside the API.
Make “secure by default” a non-negotiable constraint, not a nice-to-have.
4. Resilience is part of our job now
Between:

Model drift,
Supply-chain attacks,
Framework-level zero days like React2Shell,
And even outages in providers mitigating those zero days,
we’re building on ground that moves under our feet.

So the real question becomes:

How quickly can we notice, understand, patch, and recover

— without taking our users down with us?

That’s not just a security team problem. It’s architecture. It’s observability. It’s how we wire our CI/CD, how we containerize apps, how we handle secrets.

And honestly, it’s how seriously we take our responsibility to the people using the systems we build.

React got hacked.

It’s worse than a scary headline because it’s not just about React.

It’s about what happens any time we blindly trust complex internal machinery at the edge of our trust boundary.

Patch your apps.

Check your assumptions.

And next time your framework promises “magic,” ask one more question:

“What does this trust — and what happens if that trust breaks?”

If you enjoyed this breakdown or learned something new, tap the 👏 button, leave a comment, or share it with someone building in this space.

You can also follow me on Medium to catch future deep dives on AI systems, open-source infrastructure, and research software engineering.

Programming
Technology
Software Development
Web Development