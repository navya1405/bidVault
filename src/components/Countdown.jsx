import { useState, useEffect } from 'react';
import { formatDistanceToNow, isPast, isFuture } from 'date-fns';

export default function Countdown({ endTime, startTime }) {
    const [display, setDisplay] = useState('');
    const [urgent, setUrgent] = useState(false);
    const [status, setStatus] = useState('');

    useEffect(() => {
        const tick = () => {
            const end = new Date(endTime);
            const start = startTime ? new Date(startTime) : null;
            const now = new Date();

            if (start && isFuture(start)) {
                setDisplay(`Starts ${formatDistanceToNow(start, { addSuffix: true })}`);
                setStatus('upcoming');
                setUrgent(false);
                return;
            }

            if (isPast(end)) {
                setDisplay('Ended');
                setStatus('ended');
                setUrgent(false);
                return;
            }

            const diff = end - now;
            const hours = Math.floor(diff / 3600000);
            const mins = Math.floor((diff % 3600000) / 60000);
            const secs = Math.floor((diff % 60000) / 1000);

            setUrgent(diff < 5 * 60 * 1000);
            setStatus('active');

            if (hours > 0) setDisplay(`${hours}h ${mins}m`);
            else if (mins > 0) setDisplay(`${mins}m ${secs}s`);
            else setDisplay(`${secs}s`);
        };

        tick();
        const id = setInterval(tick, 1000);
        return () => clearInterval(id);
    }, [endTime, startTime]);

    return (
        <span className={`countdown ${urgent ? 'countdown-urgent' : ''}`}>
            {display}
        </span>
    );
}
