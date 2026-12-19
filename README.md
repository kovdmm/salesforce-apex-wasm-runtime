# Salesforce Apex WASM Runtime

This project is intended to practice in development of WASM modules on Rust and WASM runtimes on high-level programming languages. Don't look at the project name, I don't know will I succeed in my plan or not.

So the plan is pretty simple and consists of a two steps:

1. Implement a WASM module (really simple, rust language is the best candidate for it)
2. Implement a runtime on very restrictive high-level programming language like Apex (???)

I just started with a pretty simple WASM module of a i32 math (only `div`, `mul`, `sub`, `add`, `fib`, `fact` function are implemented now, just to test their capabilities in the runtime). How to build a WASM module is the only thing in my plan that I understand well after a month of practicing Rust. 

The next step is to create a Salesforce metadata-package, which will contain only Apex classes. Wish me a good luck!

I probably don't even finish this project.

## AI disclaimer

It's just a coding project for fun, so AI is used as a search engine and code-reviewer in this project, while I write code myself. I don't plan to retype AI's code or ask it to develop something instead of me.
