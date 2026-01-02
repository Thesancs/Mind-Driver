import { useEffect, useRef } from 'react';
import { useMotionValue, useSpring, useTransform, animate } from 'framer-motion';

interface AnimatedNumberProps {
    value: number;
    formatter?: (value: number) => string;
    duration?: number;
}

export function AnimatedNumber({ value, formatter, duration = 1 }: AnimatedNumberProps) {
    const motionValue = useMotionValue(0);
    const springValue = useSpring(motionValue, {
        damping: 30,
        stiffness: 100,
    });

    // Use transform to format the value
    const displayValue = useTransform(springValue, (latest) => {
        return formatter ? formatter(latest) : Math.round(latest).toString();
    });

    const ref = useRef<HTMLSpanElement>(null);

    useEffect(() => {
        // Update the motion value when the target value changes
        animate(motionValue, value, { duration });
    }, [value, motionValue, duration]);

    // Use effect to manually update text content for better performance if needed
    // but for simple cases useTransform/motion.span is fine.
    // However, for complex formatting like Currency, sometimes it's easier to just observe the value.

    useEffect(() => {
        const unsubscribe = displayValue.on('change', (latest) => {
            if (ref.current) {
                ref.current.textContent = latest;
            }
        });
        return () => unsubscribe();
    }, [displayValue]);

    return <span ref={ref}>{formatter ? formatter(0) : '0'}</span>;
}
