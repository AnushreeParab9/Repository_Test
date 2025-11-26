import React, { useState, useRef, useMemo, useEffect } from 'react';
import JoditEditor from 'jodit-react';

const CompJoditEditor = ({ placeholder, value, onChange }) => {
	const editorRef = useRef(null);
	const [content, setContent] = useState('');

	const config = useMemo(() => ({
		readonly: false, // all options from https://xdsoft.net/jodit/docs/,
		placeholder: placeholder || 'Start typings...'
	}),
		[placeholder]
	);

	useEffect(() => {
		if (editorRef.current && editorRef.current.value !== value) {
			editorRef.current.value = value;
			console.log("new value : ", editorRef.current.value);
		}
	}, [value]);

	return (
		<JoditEditor
			ref={editorRef}
			value={value}
			config={config}
			//tabIndex={1} // tabIndex of textarea
			//onBlur={newContent => setContent(newContent)} // preferred to use only this option to update the content for performance reasons
			onChange={(newValue) => onChange(newValue)}
		/>
	);
};

export default CompJoditEditor;