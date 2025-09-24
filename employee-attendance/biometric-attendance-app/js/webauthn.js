// WebAuthn API implementation for biometric authentication

class WebAuthnHelper {
    constructor() {
        this.isSupported = this.checkSupport();
    }
    
    // Check if WebAuthn is supported
    checkSupport() {
        return window.PublicKeyCredential && 
               navigator.credentials && 
               navigator.credentials.create && 
               navigator.credentials.get;
    }
    
    // Convert ArrayBuffer to Base64
    arrayBufferToBase64(buffer) {
        const bytes = new Uint8Array(buffer);
        let binary = '';
        for (let i = 0; i < bytes.byteLength; i++) {
            binary += String.fromCharCode(bytes[i]);
        }
        return btoa(binary);
    }
    
    // Convert Base64 to ArrayBuffer
    base64ToArrayBuffer(base64) {
        const binary = atob(base64);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) {
            bytes[i] = binary.charCodeAt(i);
        }
        return bytes.buffer;
    }
    
    // Generate random challenge
    generateChallenge() {
        const array = new Uint8Array(32);
        crypto.getRandomValues(array);
        return array;
    }
    
    // Register new credential (for first-time setup)
    async registerCredential(username, displayName) {
        if (!this.isSupported) {
            throw new Error('WebAuthn is not supported in this browser');
        }
        
        const challenge = this.generateChallenge();
        const userId = new TextEncoder().encode(username);
        
        const publicKeyCredentialCreationOptions = {
            challenge: challenge,
            rp: {
                name: "Biometric Attendance System",
                id: window.location.hostname,
            },
            user: {
                id: userId,
                name: username,
                displayName: displayName,
            },
            pubKeyCredParams: [
                {
                    alg: -7, // ES256
                    type: "public-key"
                },
                {
                    alg: -257, // RS256
                    type: "public-key"
                }
            ],
            authenticatorSelection: {
                authenticatorAttachment: "platform", // Prefer platform authenticators (built-in)
                userVerification: "required"
            },
            timeout: 60000,
            attestation: "direct"
        };
        
        try {
            const credential = await navigator.credentials.create({
                publicKey: publicKeyCredentialCreationOptions
            });
            
            return {
                id: credential.id,
                rawId: this.arrayBufferToBase64(credential.rawId),
                response: {
                    attestationObject: this.arrayBufferToBase64(credential.response.attestationObject),
                    clientDataJSON: this.arrayBufferToBase64(credential.response.clientDataJSON)
                },
                type: credential.type,
                challenge: this.arrayBufferToBase64(challenge)
            };
        } catch (error) {
            console.error('WebAuthn registration failed:', error);
            throw error;
        }
    }
    
    // Authenticate with existing credential
    async authenticateCredential(credentialIds = []) {
        if (!this.isSupported) {
            throw new Error('WebAuthn is not supported in this browser');
        }
        
        const challenge = this.generateChallenge();
        
        const publicKeyCredentialRequestOptions = {
            challenge: challenge,
            allowCredentials: credentialIds.map(id => ({
                id: this.base64ToArrayBuffer(id),
                type: 'public-key'
            })),
            userVerification: "required",
            timeout: 60000,
        };
        
        try {
            const assertion = await navigator.credentials.get({
                publicKey: publicKeyCredentialRequestOptions
            });
            
            return {
                id: assertion.id,
                rawId: this.arrayBufferToBase64(assertion.rawId),
                response: {
                    authenticatorData: this.arrayBufferToBase64(assertion.response.authenticatorData),
                    clientDataJSON: this.arrayBufferToBase64(assertion.response.clientDataJSON),
                    signature: this.arrayBufferToBase64(assertion.response.signature),
                    userHandle: assertion.response.userHandle ? this.arrayBufferToBase64(assertion.response.userHandle) : null
                },
                type: assertion.type,
                challenge: this.arrayBufferToBase64(challenge)
            };
        } catch (error) {
            console.error('WebAuthn authentication failed:', error);
            throw error;
        }
    }
    
    // Simplified authentication for attendance (fallback to basic verification)
    async authenticateForAttendance() {
        if (!this.isSupported) {
            // Fallback: simulate biometric authentication with user confirmation
            return new Promise((resolve, reject) => {
                const confirmed = confirm(
                    'WebAuthn is not supported in this browser.\n\n' +
                    'For demonstration purposes, click OK to simulate biometric authentication.\n\n' +
                    'In a real implementation, this would require actual biometric verification.'
                );
                
                if (confirmed) {
                    resolve({
                        success: true,
                        method: 'fallback',
                        timestamp: Date.now()
                    });
                } else {
                    reject(new Error('Authentication cancelled by user'));
                }
            });
        }
        
        try {
            // Try to authenticate with any available credential
            const result = await this.authenticateCredential([]);
            return {
                success: true,
                method: 'webauthn',
                credential: result,
                timestamp: Date.now()
            };
        } catch (error) {
            // If no credentials are registered, offer fallback
            if (error.name === 'NotAllowedError' || error.name === 'InvalidStateError') {
                const fallback = confirm(
                    'No biometric credentials found or authentication failed.\n\n' +
                    'For demonstration purposes, click OK to simulate biometric authentication.\n\n' +
                    'In a real implementation, you would need to register your biometric data first.'
                );
                
                if (fallback) {
                    return {
                        success: true,
                        method: 'fallback',
                        timestamp: Date.now()
                    };
                }
            }
            
            throw error;
        }
    }
}

// Global WebAuthn helper instance
window.webAuthnHelper = new WebAuthnHelper();

