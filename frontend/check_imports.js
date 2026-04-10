import * as LR from 'lucide-react';
import * as drei from '@react-three/drei';
import { motion, AnimatePresence } from 'framer-motion';

const check = (lib, imports, libName) => {
    for (const item of imports) {
        if (lib[item] === undefined) {
            console.log(`ERROR: ${item} is undefined in ${libName}`);
        }
    }
};

const lrImports = ['Award', 'Clock', 'ChevronRight', 'Share2', 'Download', 'Filter', 'MapPin', 'ShieldCheck', 'Activity', 'Sparkles', 'Zap', 'Loader2', 'Search', 'XCircle', 'Lock', 'User', 'Globe', 'BarChart3', 'Shield', 'LayoutDashboard', 'PlusCircle', 'Bell', 'ChevronLeft', 'ShieldAlert', 'UploadCloud', 'FileText', 'AlertCircle', 'Mic', 'CheckCircle', 'ArrowRight'];

check(LR, lrImports, 'lucide-react');

const dreiImports = ['Sphere', 'MeshDistortMaterial', 'Float', 'Stars'];
check(drei, dreiImports, '@react-three/drei');

if (!motion || !motion.div) console.log("ERROR: motion is undefined in framer-motion");
if (!AnimatePresence) console.log("ERROR: AnimatePresence is undefined in framer-motion");

console.log("Check complete.");
