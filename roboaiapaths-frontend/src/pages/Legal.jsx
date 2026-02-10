import React from 'react';
import { useParams, Link } from 'react-router-dom';

const Legal = () => {
    const { type } = useParams();
    const isTerms = type === 'terms';
    const title = isTerms ? 'Terms & Conditions' : 'Privacy Policy';

    return (
        <div className="max-w-4xl mx-auto py-12 px-4">
            <h1 className="text-3xl font-bold mb-6">{title}</h1>
            <div className="prose max-w-none text-gray-600">
                <p className="mb-4">Last updated: {new Date().toLocaleDateString()}</p>
                <p className="mb-4">
                    Welcome to RoboAIPaths. By using our website, you agree to these {title.toLowerCase()}.
                </p>
                <h2 className="text-xl font-bold text-gray-800 mt-6 mb-3">1. Introduction</h2>
                <p className="mb-4">
                    This is a placeholder for the {title}. In a production environment, this page would contain the full legal text required for compliance.
                </p>
                <h2 className="text-xl font-bold text-gray-800 mt-6 mb-3">2. User Accounts</h2>
                <p className="mb-4">
                    When you create an account with us, you must provide us information that is accurate, complete, and current at all times. Failure to do so constitutes a breach of the Terms, which may result in immediate termination of your account on our Service.
                </p>
                <h2 className="text-xl font-bold text-gray-800 mt-6 mb-3">3. Content</h2>
                <p className="mb-4">
                    Our Service allows you to post, link, store, share and otherwise make available certain information, text, graphics, videos, or other material. You are responsible for the content that you post to the Service, including its legality, reliability, and appropriateness.
                </p>
                <div className="mt-8 pt-6 border-t">
                    <Link to="/" className="text-primary hover:underline">
                        &larr; Back to Home
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default Legal;
