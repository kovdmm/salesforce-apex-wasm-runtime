#![cfg_attr(target_arch = "wasm32", no_std)]

#[cfg(target_arch = "wasm32")]
#[panic_handler]
fn panic(_info: &core::panic::PanicInfo) -> ! {
    core::arch::wasm32::unreachable()
}

#[unsafe(no_mangle)]
pub extern "C" fn div(a: i32, b: i32) -> i32 {
    #[cfg(target_arch = "wasm32")]
    if b == 0 {
        core::arch::wasm32::unreachable();
    }
    a.wrapping_div(b)
}

#[unsafe(no_mangle)]
pub extern "C" fn mul(a: i32, b: i32) -> i32 {
    a * b
}

#[unsafe(no_mangle)]
pub extern "C" fn sub(a: i32, b: i32) -> i32 {
    a - b
}

#[unsafe(no_mangle)]
pub extern "C" fn add(a: i32, b: i32) -> i32 {
    a + b
}

#[unsafe(no_mangle)]
pub extern "C" fn fib(n: i32) -> i32 {
    if n <= 0 {
        return 0;
    }

    let (mut prev, mut curr) = (0, 1);
    for _ in 1..n {
        (prev, curr) = (curr, prev + curr);
    }
    curr
}

#[unsafe(no_mangle)]
pub extern "C" fn fact(n: i32) -> i32 {
    if n < 1 {
        return 0;
    }
    (1..=n).product()
}


#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_div() {
        assert_eq!(div(1, 1), 1);
        assert_eq!(div(2, 2), 1);
        assert_eq!(div(4, 2), 2);
        assert_eq!(div(33, 3), 11);
        assert_eq!(div(100, 3), 33);
        assert_eq!(div(35, 6), 5);
        
        assert_eq!(div(10, 2), 5);
        assert_eq!(div(-10, 2), -5);
        assert_eq!(div(10, -2), -5);
        assert_eq!(div(-10, -2), 5);
    }

    #[test]
    fn test_mul() {
        assert_eq!(mul(1, 1), 1);
        assert_eq!(mul(1, 2), 2);
        assert_eq!(mul(2, 2), 4);
        assert_eq!(mul(11, 3), 33);
        assert_eq!(mul(33, 3), 99);
        assert_eq!(mul(5, 6), 30);
        
        assert_eq!(mul(10, 2), 20);
        assert_eq!(mul(-10, 2), -20);
        assert_eq!(mul(10, -2), -20);
        assert_eq!(mul(-10, -2), 20);
    }

    #[test]
    fn test_sub() {
        assert_eq!(sub(1000, 7), 993);
        assert_eq!(sub(25, 50), -25);
        assert_eq!(sub(33, 11), 22);
    }

    #[test]
    fn test_add() {
        assert_eq!(add(1000, 7), 1007);
        assert_eq!(add(-25, 50), 25);
        assert_eq!(add(33, 11), 44);
    }

    #[test]
    fn test_fib() {
        assert_eq!(fib(0), 0);
        assert_eq!(fib(1), 1);
        assert_eq!(fib(2), 1);
        assert_eq!(fib(3), 2);
        assert_eq!(fib(4), 3);
        assert_eq!(fib(5), 5);
        assert_eq!(fib(6), 8);
    }

    #[test]
    fn test_fact() {
        assert_eq!(fact(0), 0);
        assert_eq!(fact(1), 1);
        assert_eq!(fact(2), 2);
        assert_eq!(fact(3), 6);
        assert_eq!(fact(4), 24);
        assert_eq!(fact(5), 120);
        assert_eq!(fact(6), 720);
    }
}