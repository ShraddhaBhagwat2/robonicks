import React, { useState } from 'react';

const distributors = [
  { code: 'DXXXX1', name: 'Steve Smith' },
  { code: 'DXXXX2', name: 'Pat Cummins' },
  { code: 'DXXXX3', name: 'David Warner' },
];

const distributorCodes = distributors.map((d) => d.code);
const distributorNames = distributors.map((d) => d.name);

const distributorStock: Record<string, number> = {
  DXXXX1: 6,
  DXXXX2: 4,
  DXXXX3: 9,
};

const initialSelectedName = distributorNames[1] ?? distributorNames[0] ?? null;
const initialSelectedCode: string | null = null;

const Stock: React.FC = () => {
  const [isCodeOpen, setIsCodeOpen] = useState(false);
  const [isNameOpen, setIsNameOpen] = useState(false);

  const [selectedCode, setSelectedCode] = useState<string | null>(initialSelectedCode);
  const [selectedName, setSelectedName] = useState<string | null>(initialSelectedName);

  const [codeSelected, setCodeSelected] = useState(false);
  const [nameSelected, setNameSelected] = useState(Boolean(initialSelectedName));

  // Resolve final CODE
  const resolvedCode =
    selectedCode ??
    (selectedName ? distributors.find((item) => item.name === selectedName)?.code ?? null : null);

  // Resolve final NAME
  const resolvedName =
    selectedName ??
    (selectedCode ? distributors.find((item) => item.code === selectedCode)?.name ?? null : null);

  const currentStockValue = resolvedCode ? distributorStock[resolvedCode] ?? null : null;
  const formattedStock = currentStockValue !== null ? currentStockValue.toString().padStart(2, '0') : '--';

  const toggleCodeDropdown = () => {
    setIsCodeOpen((prev) => !prev);
    if (!isCodeOpen && isNameOpen) setIsNameOpen(false);
  };

  const toggleNameDropdown = () => {
    setIsNameOpen((prev) => !prev);
    if (!isNameOpen && isCodeOpen) setIsCodeOpen(false);
  };

  const handleCodeSelect = (code: string) => {
    setSelectedCode(code);
    setCodeSelected(true);

    const distributor = distributors.find((item) => item.code === code) ?? null;
    if (distributor) {
      setSelectedName(distributor.name);
      setNameSelected(false);
    }

    setIsCodeOpen(false);
    setIsNameOpen(false);
  };

  const handleNameSelect = (name: string) => {
    setSelectedName(name);
    setNameSelected(true);
    setCodeSelected(false);

    const distributor = distributors.find((item) => item.name === name) ?? null;
    if (distributor) {
      setSelectedCode(distributor.code);
    }

    setIsNameOpen(false);
    setIsCodeOpen(false);
  };

  return (
    <div className="flex flex-col items-center space-y-12">
      <div className="flex h-20 w-full items-center justify-center bg-[#1A9929]">
        <div className="font-odor text-[36px] text-white">IVD Server</div>
      </div>

      <div className="flex w-full max-w-5xl flex-col items-center space-y-8 bg-white px-10 py-12 text-center">
        <div className="font-odor text-[40px] text-black">Summary Stock at Distributor</div>

        <div className="flex w-full flex-wrap justify-center gap-12">
          
          {/* ========= CODE SELECT ========= */}
          <div className="flex items-start gap-4">
            <span
              className={
                codeSelected
                  ? "mt-2 flex h-6 w-6 items-center justify-center rounded-full bg-[#1A9929] text-xs font-bold text-white"
                  : "mt-2 h-6 w-6 rounded-full border-2 border-[#1A9929]"
              }
            >
              {codeSelected ? "✓" : null}
            </span>

            <div className="w-72 overflow-hidden rounded-lg border-2 border-[#1A9929] bg-white">
              <div className="flex items-center justify-between border-b border-[#1A9929] px-5 py-4">
                <span className="text-base font-semibold text-black">
                  {selectedCode ?? "Select Distributor Code"}
                </span>
                <button onClick={toggleCodeDropdown} className="text-black text-xl">
                  <span className={isCodeOpen ? "rotate-180 inline-block" : ""}>▼</span>
                </button>
              </div>

              <div className={isCodeOpen ? "space-y-3 px-5 py-5" : "hidden"}>
                {distributorCodes.map((code) => (
                  <button
                    key={code}
                    onClick={() => handleCodeSelect(code)}
                    className={
                      code === selectedCode
                        ? "block w-full rounded-md bg-[#1A9929] px-2 py-2 text-left text-white"
                        : "block w-full px-2 py-2 text-left text-black hover:bg-[#E8F8EC]"
                    }
                  >
                    {code}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-10 text-lg font-semibold text-black">OR</div>

          
          <div className="flex items-start gap-4">
            <span
              className={
                nameSelected
                  ? "mt-2 flex h-6 w-6 items-center justify-center rounded-full bg-[#1A9929] text-xs font-bold text-white"
                  : "mt-2 h-6 w-6 rounded-full border-2 border-[#1A9929]"
              }
            >
              {nameSelected ? "✓" : null}
            </span>

            <div className="w-72 overflow-hidden rounded-lg border-2 border-[#1A9929] bg-white">
              <div className="flex items-center justify-between border-b border-[#1A9929] px-5 py-4">
                <span className="text-base font-semibold text-black">
                  {selectedName ?? "Select Distributor Name"}
                </span>
                <button onClick={toggleNameDropdown} className="text-black text-xl">
                  <span className={isNameOpen ? "rotate-180 inline-block" : ""}>▼</span>
                </button>
              </div>

              <div className={isNameOpen ? "space-y-3 px-5 py-5" : "hidden"}>
                {distributorNames.map((name) => (
                  <button
                    key={name}
                    onClick={() => handleNameSelect(name)}
                    className={
                      name === selectedName
                        ? "block w-full rounded-md bg-[#1A9929] px-2 py-2 text-left text-white"
                        : "block w-full px-2 py-2 text-left text-black hover:bg-[#E8F8EC]"
                    }
                  >
                    {name}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

       
        <div className="mt-12 flex w-full max-w-3xl flex-col items-center space-y-6">

          <div className="self-start text-left text-sm font-semibold text-black">
            {codeSelected ? (
              <>Distributor Name: <span className="font-normal">{resolvedName ?? "—"}</span></>
            ) : (
              <>Distributor Code: <span className="font-normal">{resolvedCode ?? "—"}</span></>
            )}
          </div>

          <div className="flex items-center gap-4 text-black">
            <span className="font-odor text-[36px]">Current Stock :-</span>
            <span className="flex h-16 w-24 items-center justify-center rounded-full bg-[#1A9929] text-3xl font-semibold text-white">
              {formattedStock}
            </span>
            <span className="text-2xl font-medium">Stocks</span>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Stock;
