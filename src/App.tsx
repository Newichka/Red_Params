import { useRef } from 'react';
import { ParamEditor, ParamEditorRef, Param, Model } from './ParamEditor';

// Пример данных для демонстрации
const exampleParams: Param[] = [
  { id: 1, name: 'Назначение', type: 'string' },
  { id: 2, name: 'Длина', type: 'string' },
  { id: 3, name: 'Ширина', type: 'string' },
];

const exampleModel: Model = {
  paramValues: [
    { paramId: 1, value: 'повседневное' },
    { paramId: 2, value: 'макси' },
  ],
};

function App() {
  const editorRef = useRef<ParamEditorRef>(null);

  const handleGetModel = () => {
    const model = editorRef.current?.getModel();
    console.log('Текущая модель:', model);
    alert(JSON.stringify(model, null, 2));
  };

  return (
    <div style={{ padding: '20px' }}>
      <ParamEditor ref={editorRef} params={exampleParams} model={exampleModel} />
      <div style={{ marginTop: '20px' }}>
        <button
          onClick={handleGetModel}
          style={{
            padding: '10px 20px',
            fontSize: '16px',
            backgroundColor: '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
          }}
        >
          Получить модель (getModel)
        </button>
      </div>
    </div>
  );
}

export default App;
