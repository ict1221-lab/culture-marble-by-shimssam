
import React, { useState } from 'react';

interface DiceProps {
  onRoll: (value: number) => void;
  isRolling: boolean;
}

const Dice: React.FC<DiceProps> = ({ onRoll, isRolling }) => {
  const [currentVal, setCurrentVal] = useState(1);

  const rollDice = () => {
    if (isRolling) return;
    
    let rollCount = 0;
    const interval = setInterval(() => {
      setCurrentVal(Math.floor(Math.random() * 6) + 1);
      rollCount++;
      if (rollCount > 10) {
        clearInterval(interval);
        const finalVal = Math.floor(Math.random() * 6) + 1;
        setCurrentVal(finalVal);
        onRoll(finalVal);
      }
    }, 100);
  };

  const getDiceFace = (val: number) => {
    switch (val) {
      case 1: return <div className="grid grid-cols-3 grid-rows-3 p-2 gap-1"><div className="col-start-2 row-start-2 w-3 h-3 bg-red-600 rounded-full"></div></div>;
      case 2: return <div className="grid grid-cols-3 grid-rows-3 p-2 gap-1"><div className="col-start-1 row-start-1 w-3 h-3 bg-black rounded-full"></div><div className="col-start-3 row-start-3 w-3 h-3 bg-black rounded-full"></div></div>;
      case 3: return <div className="grid grid-cols-3 grid-rows-3 p-2 gap-1"><div className="col-start-1 row-start-1 w-3 h-3 bg-black rounded-full"></div><div className="col-start-2 row-start-2 w-3 h-3 bg-black rounded-full"></div><div className="col-start-3 row-start-3 w-3 h-3 bg-black rounded-full"></div></div>;
      case 4: return <div className="grid grid-cols-3 grid-rows-3 p-2 gap-1"><div className="col-start-1 row-start-1 w-3 h-3 bg-black rounded-full"></div><div className="col-start-3 row-start-1 w-3 h-3 bg-black rounded-full"></div><div className="col-start-1 row-start-3 w-3 h-3 bg-black rounded-full"></div><div className="col-start-3 row-start-3 w-3 h-3 bg-black rounded-full"></div></div>;
      case 5: return <div className="grid grid-cols-3 grid-rows-3 p-2 gap-1"><div className="col-start-1 row-start-1 w-3 h-3 bg-black rounded-full"></div><div className="col-start-3 row-start-1 w-3 h-3 bg-black rounded-full"></div><div className="col-start-2 row-start-2 w-3 h-3 bg-black rounded-full"></div><div className="col-start-1 row-start-3 w-3 h-3 bg-black rounded-full"></div><div className="col-start-3 row-start-3 w-3 h-3 bg-black rounded-full"></div></div>;
      case 6: return <div className="grid grid-cols-3 grid-rows-3 p-2 gap-1"><div className="col-start-1 row-start-1 w-3 h-3 bg-black rounded-full"></div><div className="col-start-1 row-start-2 w-3 h-3 bg-black rounded-full"></div><div className="col-start-1 row-start-3 w-3 h-3 bg-black rounded-full"></div><div className="col-start-3 row-start-1 w-3 h-3 bg-black rounded-full"></div><div className="col-start-3 row-start-2 w-3 h-3 bg-black rounded-full"></div><div className="col-start-3 row-start-3 w-3 h-3 bg-black rounded-full"></div></div>;
      default: return null;
    }
  };

  return (
    <button 
      onClick={rollDice}
      disabled={isRolling}
      className={`w-20 h-20 bg-white border-4 border-gray-300 rounded-2xl shadow-xl flex items-center justify-center transition-all ${isRolling ? 'animate-bounce' : 'hover:scale-105 active:scale-95'}`}
    >
      {getDiceFace(currentVal)}
    </button>
  );
};

export default Dice;
